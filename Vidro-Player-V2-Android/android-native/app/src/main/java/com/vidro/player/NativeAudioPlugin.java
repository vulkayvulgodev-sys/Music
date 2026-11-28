package com.vidro.player;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.database.Cursor;
import android.content.ComponentName;
import androidx.activity.result.ActivityResult;
import androidx.core.content.ContextCompat;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.session.MediaController;
import androidx.media3.session.SessionToken;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.common.util.concurrent.ListenableFuture;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;

@CapacitorPlugin(name = "NativeAudio")
public final class NativeAudioPlugin extends Plugin {
  private MediaController controller;
  private ListenableFuture<MediaController> controllerFuture;

  private void withController(PluginCall call, Consumer<MediaController> action) {
    if (controller != null && controller.isConnected()) { action.accept(controller); return; }
    SessionToken token = new SessionToken(getContext(), new ComponentName(getContext(), PlaybackService.class));
    ListenableFuture<MediaController> future = new MediaController.Builder(getContext(), token).buildAsync();
    controllerFuture = future;
    future.addListener(() -> {
      try { controller = future.get(); action.accept(controller); }
      catch (Exception error) { call.reject("Falha ao conectar o player Android", error); }
    }, ContextCompat.getMainExecutor(getContext()));
  }

  @PluginMethod public void pickAndPlay(PluginCall call) {
    Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
    intent.setType("audio/*");
    intent.addCategory(Intent.CATEGORY_OPENABLE);
    intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
    intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
    startActivityForResult(call, intent, "filesSelected");
  }

  @ActivityCallback private void filesSelected(PluginCall call, ActivityResult result) {
    if (call == null) return;
    if (result.getResultCode() != Activity.RESULT_OK) { call.resolve(); return; }
    Intent data = result.getData();
    List<Uri> uris = new ArrayList<>();
    if (data != null && data.getClipData() != null) {
      for (int i = 0; i < data.getClipData().getItemCount(); i++) uris.add(data.getClipData().getItemAt(i).getUri());
    }
    if (uris.isEmpty() && data != null && data.getData() != null) uris.add(data.getData());
    if (uris.isEmpty()) { call.reject("Nenhum áudio selecionado"); return; }
    List<MediaItem> items = new ArrayList<>();
    for (Uri uri : uris) {
      try { getContext().getContentResolver().takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION); }
      catch (SecurityException ignored) { }
      String title = "Música local";
      try (Cursor cursor = getContext().getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
        if (cursor != null && cursor.moveToFirst()) title = cursor.getString(0);
      } catch (Exception ignored) { }
      MediaMetadata metadata = new MediaMetadata.Builder().setTitle(title).setArtist("Arquivo local").build();
      items.add(new MediaItem.Builder().setUri(uri).setMediaId(uri.toString()).setMediaMetadata(metadata).build());
    }
    withController(call, player -> {
      player.setMediaItems(items);
      player.prepare();
      player.play();
      JSObject response = new JSObject();
      response.put("count", items.size());
      response.put("title", String.valueOf(items.get(0).mediaMetadata.title));
      call.resolve(response);
    });
  }

  @PluginMethod public void toggle(PluginCall call) {
    withController(call, p -> {
      if (p.isPlaying()) p.pause(); else p.play();
      JSObject data = new JSObject(); data.put("playing", p.isPlaying()); call.resolve(data);
    });
  }
  @PluginMethod public void next(PluginCall call) {
    withController(call, p -> { if (p.hasNextMediaItem()) p.seekToNextMediaItem(); call.resolve(); });
  }
  @PluginMethod public void previous(PluginCall call) {
    withController(call, p -> { if (p.hasPreviousMediaItem()) p.seekToPreviousMediaItem(); else p.seekTo(0); call.resolve(); });
  }
  @PluginMethod public void state(PluginCall call) {
    withController(call, p -> {
      JSObject data = new JSObject();
      data.put("playing", p.isPlaying());
      data.put("title", p.getCurrentMediaItem() == null ? "" : String.valueOf(p.getCurrentMediaItem().mediaMetadata.title));
      data.put("position", p.getCurrentPosition());
      data.put("duration", Math.max(0, p.getDuration()));
      call.resolve(data);
    });
  }
  @Override protected void handleOnDestroy() {
    if (controllerFuture != null) MediaController.releaseFuture(controllerFuture);
    controller = null;
    super.handleOnDestroy();
  }
}

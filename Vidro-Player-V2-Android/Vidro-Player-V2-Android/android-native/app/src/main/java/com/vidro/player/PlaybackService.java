package com.vidro.player;

import androidx.annotation.Nullable;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;

/** Native Media3 session. Android controls the audio, not the WebView. */
public final class PlaybackService extends MediaSessionService {
  private MediaSession session;
  @Override public void onCreate() {
    super.onCreate();
    ExoPlayer player = new ExoPlayer.Builder(this).build();
    session = new MediaSession.Builder(this, player).build();
  }
  @Override @Nullable public MediaSession onGetSession(MediaSession.ControllerInfo info) { return session; }
  @Override public void onDestroy() {
    if (session != null) {
      session.getPlayer().release();
      session.release();
      session = null;
    }
    super.onDestroy();
  }
}

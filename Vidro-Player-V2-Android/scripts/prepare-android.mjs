import { cp, readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

const root=resolve('android/app/src/main');
const java=resolve(root,'java/com/vidro/player');
await mkdir(java,{recursive:true});
for(const name of ['NativeAudioPlugin.java','PlaybackService.java'])
  await cp(resolve('android-native/app/src/main/java/com/vidro/player',name),resolve(java,name));
const activity=resolve(root,'java/com/vidroplayer/mobile/MainActivity.java');
let source=await readFile(activity,'utf8');
if(!source.includes('registerPlugin(NativeAudioPlugin.class)')) {
 source=source.replace('import com.getcapacitor.BridgeActivity;', 'import com.getcapacitor.BridgeActivity;\nimport android.os.Bundle;\nimport com.vidro.player.NativeAudioPlugin;');
 source=source.replace(/public class MainActivity extends BridgeActivity\s*\{/, `public class MainActivity extends BridgeActivity {\n  @Override public void onCreate(Bundle savedInstanceState) {\n    registerPlugin(NativeAudioPlugin.class);\n    super.onCreate(savedInstanceState);\n  }`);
}
await writeFile(activity,source);
const gradle=resolve('android/app/build.gradle');
let build=await readFile(gradle,'utf8');
if(!build.includes('media3-exoplayer')) {
 build=build.replace(/dependencies\s*\{/,`dependencies {\n    implementation 'androidx.media3:media3-exoplayer:1.8.0'\n    implementation 'androidx.media3:media3-session:1.8.0'`);
}
await writeFile(gradle,build);
const manifest=resolve(root,'AndroidManifest.xml');
let xml=await readFile(manifest,'utf8');
if(!xml.includes('FOREGROUND_SERVICE_MEDIA_PLAYBACK')) {
 xml=xml.replace(/<application\b/,`<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />\n    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />\n    <application`);
 xml=xml.replace(/<\/application>/,`<service android:name="com.vidro.player.PlaybackService" android:foregroundServiceType="mediaPlayback" android:exported="true">\n      <intent-filter><action android:name="androidx.media3.session.MediaSessionService" /></intent-filter>\n    </service>\n    </application>`);
}
await writeFile(manifest,xml);
console.log('Integração Android nativa instalada. Abra Android Studio e sincronize o Gradle.');

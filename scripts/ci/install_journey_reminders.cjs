'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');

module.exports = function installReminders(main) {
  const java = path.join(main, 'java/com/lumenfall/app');
  const activity = path.join(java, 'MainActivity.java');
  const manifest = path.join(main, 'AndroidManifest.xml');
  const src = fs.readFileSync(activity, 'utf8');
  const xml = fs.readFileSync(manifest, 'utf8').replace(/<application\s*\/>/, '<application></application>');
  assert(xml.includes('</application>') && xml.includes('</manifest>') && !xml.includes('POST_NOTIFICATIONS'));
  assert(src.includes('super.onCreate(savedInstanceState);') && !src.includes('JourneyReminders'));
  fs.copyFileSync(path.resolve(__dirname, '../../mobile/native/JourneyReminders.java'), path.join(java, 'JourneyReminders.java'));
  fs.writeFileSync(activity, src.replace('super.onCreate(savedInstanceState);',
    'registerPlugin(JourneyReminders.class);\n        super.onCreate(savedInstanceState);'));
  fs.writeFileSync(manifest, xml.replace('</application>',
    '<receiver android:name="com.lumenfall.app.JourneyReminders$Receiver" android:exported="false" />\n    </application>')
    .replace('</manifest>', '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n</manifest>'));
  const dir = path.join(main, 'res/drawable');
  fs.mkdirSync(dir, {recursive:true});
  fs.writeFileSync(path.join(dir, 'ic_journey.xml'),
    '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">\n' +
    '    <path android:fillColor="#FFFFFFFF" android:pathData="M12,1 L15,9 L22,12 L15,15 L12,23 L9,15 L2,12 L9,9 Z" />\n</vector>\n');
};

'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {install}=require('../../scripts/ci/install_android_updater.cjs');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'lumenfall-updater-'));
try {
  const main=path.join(temp,'app/src/main'),java=path.join(main,'java/com/lumenfall/app');
  fs.mkdirSync(java,{recursive:true});
  fs.writeFileSync(path.join(java,'MainActivity.java'),'package com.lumenfall.app;\nimport com.getcapacitor.BridgeActivity;\npublic class MainActivity extends BridgeActivity {}\n');
  fs.writeFileSync(path.join(main,'AndroidManifest.xml'),'<manifest><application><provider android:name="androidx.core.content.FileProvider" android:authorities="${applicationId}.fileprovider" /></application></manifest>');
  install(temp);
  assert(fs.readFileSync(path.join(java,'MainActivity.java'),'utf8').includes('registerPlugin(AppUpdaterPlugin.class);'));
  assert(fs.readFileSync(path.join(java,'MainActivity.java'),'utf8').includes('registerPlugin(JourneyReminders.class);'));
  assert(fs.existsSync(path.join(java,'JourneyReminders.java')));
  assert(fs.existsSync(path.join(main,'res/drawable/ic_journey.xml')));
  assert(fs.readFileSync(path.join(java,'MainActivity.java'),'utf8').includes('GameBackNavigation.install(this);'));
  assert(fs.existsSync(path.join(java,'GameBackNavigation.java')),'generated activity has its native Back implementation');
  assert(fs.readFileSync(path.join(main,'AndroidManifest.xml'),'utf8').includes('REQUEST_INSTALL_PACKAGES'));
  const manifest=fs.readFileSync(path.join(main,'AndroidManifest.xml'),'utf8');
  assert(manifest.includes('android.permission.POST_NOTIFICATIONS'));
  assert(manifest.includes('JourneyReminders$Receiver" android:exported="false"'));
  assert(!manifest.includes('SCHEDULE_EXACT_ALARM'));
  assert.equal((manifest.match(/android:name="androidx.core.content.FileProvider"/g)||[]).length,1,'Preserve exactly one original Capacitor provider');
  assert.equal((manifest.match(/android:name="com.lumenfall.app.UpdateFileProvider"/g)||[]).length,1,'Updater uses its own component class and authority');
  assert(fs.readFileSync(path.join(java,'UpdateFileProvider.java'),'utf8').includes('extends androidx.core.content.FileProvider'));
  assert(fs.readFileSync(path.join(main,'res/xml/update_paths.xml'),'utf8').includes('path="updates/"'));
  assert.throws(()=>install(temp),/Unexpected generated MainActivity/,'Do not silently overwrite native customizations');
  const bin=process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME,'bin') : '';
  const command=name=>bin ? path.join(bin,name+(process.platform==='win32'?'.exe':'')) : name;
  cp.execFileSync(command('javac'),['-d',temp,'mobile/native/UpdatePolicy.java','tests/tooling/UpdatePolicyTest.java'],{stdio:'inherit'});
  cp.execFileSync(command('java'),['-cp',temp,'com.lumenfall.app.UpdatePolicyTest'],{stdio:'inherit'});
  // Compile the installed callback against lightweight Android test doubles.
  const back=fs.readFileSync(path.join(java,'GameBackNavigation.java'),'utf8');
  fs.writeFileSync(path.join(temp,'GameBackNavigation.java'),back.replace(/^import .*;$/gm,''));
  cp.execFileSync(command('javac'),['-d',temp,path.join(temp,'GameBackNavigation.java'),'tests/tooling/GameBackNavigationTest.java'],{stdio:'inherit'});
  cp.execFileSync(command('java'),['-ea','-cp',temp,'com.lumenfall.app.GameBackNavigationTest'],{stdio:'inherit'});
  // Exercise the plugin's actual Calendar arithmetic without the Android runtime.
  const reminders=fs.readFileSync(path.join(java,'JourneyReminders.java'),'utf8');
  const quiet=reminders.match(/static long afterQuiet\([^]*?\n    \}/);
  assert(quiet);
  const check=path.join(temp,'QuietHours.java');
  fs.writeFileSync(check,`import java.util.*;
    class QuietHours {
      ${quiet[0]}
      static void expect(String in, int start, int end, String out) {
        long at = java.time.Instant.parse("2026-"+in+":00Z").toEpochMilli();
        long expected = java.time.Instant.parse("2026-"+out+":00Z").toEpochMilli();
        if (afterQuiet(at,start,end)!=expected) throw new AssertionError(in);
      }
      public static void main(String[] args) {
        TimeZone.setDefault(TimeZone.getTimeZone("Europe/Copenhagen"));
        expect("12-09T21:00",22,7,"12-10T06:00");
        expect("12-10T05:59",22,7,"12-10T06:00");
        expect("12-10T06:00",22,7,"12-10T06:00");
        expect("12-10T11:10",12,14,"12-10T13:00");
        expect("12-10T11:10",12,12,"12-10T11:10");
        expect("12-10T11:10",-1,14,"12-10T11:10");
        expect("03-28T22:15",22,7,"03-29T05:00");
        expect("10-24T21:15",22,7,"10-25T06:00");
      }
    }`);
  cp.execFileSync(command('javac'),['-d',temp,check],{stdio:'inherit'});
  cp.execFileSync(command('java'),['-cp',temp,'QuietHours'],{stdio:'inherit'});
  console.log('PASS reminder quiet windows, midnight, disabled and daylight saving boundaries');
  console.log('PASS generated Android registration, permission, narrow FileProvider and overwrite control');
} finally {fs.rmSync(temp,{recursive:true,force:true});}

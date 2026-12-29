'use strict';
require('./android-touch.cjs');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),cp=require('node:child_process');
const {releaseVersion,assertNewerThanPublished}=require('../../scripts/ci/android-release-version.cjs');
const {setVersion}=require('../../scripts/ci/set_android_version.cjs');
const {archivedBaseline}=require('../../scripts/ci/guidance-archived-baseline.cjs');
const {restoreBaselineAssets}=require('../../scripts/ci/guidance-baseline-assets.cjs');
const {verify:verifyUpgrade}=require('../../scripts/ci/verify_upgrade_receipt.cjs');
const root=path.resolve(__dirname,'../..'),temp=fs.mkdtempSync(path.join(os.tmpdir(),'lumenfall-migration-'));
try{
 const v=releaseVersion('1');assert.equal(v.versionCode,1000001);assert.equal(v.versionName,'0.2.1');assert(releaseVersion('2').versionCode>v.versionCode);
 const published=[{tag_name:'android-1000002',assets:[{name:'Lumenfall.apk'}]}];assert.throws(()=>assertNewerThanPublished(v.versionCode,published));assert.throws(()=>assertNewerThanPublished(1000002,published));assert.equal(assertNewerThanPublished(1000003,published),1000002);assert.throws(()=>assertNewerThanPublished(1000003,[{tag_name:'unknown',assets:[{name:'Lumenfall.apk'}]}]));assert.equal(assertNewerThanPublished(v.versionCode,[{draft:true,tag_name:'private',assets:[{name:'Lumenfall.apk'}]}]),158);
 const apk=path.join(temp,'test.apk'),receipt=path.join(temp,'upgrade.json');fs.writeFileSync(apk,'synthetic receipt-binding fixture');assert.throws(()=>verifyUpgrade(receipt,apk,v.versionCode));
 const complete={status:'PASS',baselineColdRestartVerified:true,uidRetained:true,bothSaveSlotsRetained:true,progressAndPaidStudyRetained:true,offlineRecapDismissed:true,package:'com.lumenfall.app',origin:'https://localhost',physicalDevice:false,beforeUid:'123',afterUid:'123',candidateVersionCode:v.versionCode,baselineVersionCode:158,apkSha256:require('node:crypto').createHash('sha256').update(fs.readFileSync(apk)).digest('hex')};
 complete.installedFiveWispMigration={status:'PASS',refund:120,activeCount:5,ownedRetained:true,coldRestart:true,refundPaidOnce:true,bothSaveSlots:true,beforePrisms:10,afterPrisms:130,retainedBenchedLevel:2};complete.installedCompactWisps={status:'PASS',nativeInput:true,mechanicsRetainedAfterPurchase:true,navigation:'flat management',disclosures:['ember','tide','stone','gale','thorn','aurora','void','titan'].flatMap(id=>[false,true].map(back=>({id,back,opened:true,point:{hit:true,width:44,height:44}})))};
 complete.installedAndroidBack={status:'PASS',systemBack:{roster:true,focused:'ember'},nestedBack:['Settings','Wisps'],gameSelection:'none',backupSelection:'text'};
 fs.writeFileSync(receipt,JSON.stringify(complete));assert.equal(verifyUpgrade(receipt,apk,v.versionCode).status,'PASS');
 fs.writeFileSync(receipt,JSON.stringify({...complete,installedAndroidBack:{...complete.installedAndroidBack,nestedBack:['Wisps']}}));
 assert.throws(()=>verifyUpgrade(receipt,apk,v.versionCode),/one level per press/);
 for(const change of [{status:'RUNNING'},{bothSaveSlotsRetained:false},{afterUid:'456'},{candidateVersionCode:158},{apkSha256:'0'.repeat(64)},{offlineRecapDismissed:false},{offlineRecapDismissed:undefined}]){fs.writeFileSync(receipt,JSON.stringify({...complete,...change}));assert.throws(()=>verifyUpgrade(receipt,apk,v.versionCode));}
 for(const change of [undefined,{...complete.installedFiveWispMigration,activeCount:6},{...complete.installedFiveWispMigration,refundPaidOnce:false},{...complete.installedFiveWispMigration,afterPrisms:250},{...complete.installedFiveWispMigration,retainedBenchedLevel:0}]){fs.writeFileSync(receipt,JSON.stringify({...complete,installedFiveWispMigration:change}));assert.throws(()=>verifyUpgrade(receipt,apk,v.versionCode));}
 for(const change of [{navigation:undefined},{disclosures:[]},{disclosures:complete.installedCompactWisps.disclosures.slice(1)},{mechanicsRetainedAfterPurchase:false}]){fs.writeFileSync(receipt,JSON.stringify({...complete,installedCompactWisps:{...complete.installedCompactWisps,...change}}));assert.throws(()=>verifyUpgrade(receipt,apk,v.versionCode));}
 for(const x of ['',0,-1,'1.5','NaN','2099000001'])assert.throws(()=>releaseVersion(x));
 const file=path.join(temp,'build.gradle');fs.writeFileSync(file,'versionCode 1\nversionName "1.0"\n');setVersion(file,String(v.versionCode),v.versionName);assert.match(fs.readFileSync(file,'utf8'),/versionCode 1000001\nversionName "0.2.1"/);
 const baseline=archivedBaseline(root);assert.equal(baseline.source.length,657751);
 const restored=restoreBaselineAssets('684bfc52bb2ca523124fe63981188b9a8004d747',path.join(temp,'assets'),(id,args)=>id==='baseline-assets-tree'?baseline.tree:cp.execFileSync(args[0],args.slice(1),{cwd:root}));assert.equal(restored.assets.length,14);
 const damaged=path.join(temp,'damaged');fs.mkdirSync(path.join(damaged,'docs/qa/guidance-readability-001/development-acceptance-015'),{recursive:true});fs.writeFileSync(path.join(damaged,'docs/qa/guidance-readability-001/development-acceptance-015/whole-tree.json'),'{}');fs.writeFileSync(path.join(damaged,'docs/qa/guidance-readability-001/development-acceptance-015/complete-diff.patch'),'');assert.throws(()=>archivedBaseline(damaged));
 const workflow=fs.readFileSync(path.join(root,'.github/workflows/build-android.yml'),'utf8');assert(!/^  push:/m.test(workflow));assert(workflow.includes('secrets.LUMENFALL_KEYSTORE_BASE64'));assert(!workflow.includes('git push origin --force'));assert(workflow.includes('promote_android_release.cjs'));assert(!workflow.includes('EXPECTED_VERSION_CODE: "${{ github.run_number }}"'));
 console.log(JSON.stringify({status:'PASS',version:v,monotonicity:true,invalidVersionsRejected:6,missingOrWrongUpgradeReceiptsRejected:14,gradleAndVerifierUseSharedVersion:true,historicalSourceAnd14AssetsRestored:true,damagedHistoryRejected:true,noPushPublication:true}));
}finally{fs.rmSync(temp,{recursive:true,force:true});}

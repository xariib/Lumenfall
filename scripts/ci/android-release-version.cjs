'use strict';
const assert=require('node:assert/strict');
const { execFileSync }=require('node:child_process');
const { createHash }=require('node:crypto');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
// A repository-independent epoch leaves historical run-number builds behind.
const VERSION_CODE_BASE=1000000;
const HISTORICAL_VERSION_FLOOR=158;
function releaseVersion(runNumber){
  assert(/^\d+$/.test(String(runNumber||'')),'Positive integer workflow run number required');
  const run=Number(runNumber),code=VERSION_CODE_BASE+run;
  assert(Number.isSafeInteger(run)&&run>0&&code<=2100000000,'Android versionCode out of range');
  assert(code>HISTORICAL_VERSION_FLOOR,'Android versionCode must exceed historical releases');
  return {versionCode:code,versionName:'0.2.'+run};
}
function publishedReleases(repo,run=execFileSync){
  // GitHub includes full asset metadata. Even the first 64 releases exceed Node's default 1 MiB.
  const pages=JSON.parse(run('gh',['api','--paginate','--slurp','repos/'+repo+'/releases?per_page=100'],
    {encoding:'utf8',maxBuffer:32*1024*1024}));
  assert(Array.isArray(pages)&&pages.length>0&&pages.every(Array.isArray),'Expected complete release pages');
  return pages.flat();
}
function assertNewerThanPublished(code,releases){
 let floor=HISTORICAL_VERSION_FLOOR;
 for(const r of releases){
  if(r.draft||!(r.assets||[]).some(a=>/\.apk$/i.test(a.name)))continue;
  const match=/^android-(\d+)$/.exec(r.tag_name);assert(match,'Published APK has an unknown version tag; inspect its actual version before release');
  floor=Math.max(floor,Number(match[1]));
 }
 assert(code>floor,'Android versionCode must exceed every published APK; refusing stale run or downgrade');return floor;
}
function officialBuildVersion(runId,sha,api,activeRun=false){
  assert.match(runId,/^[1-9][0-9]*$/,'Enter the signed candidate build run ID');
  const candidate=api('repos/xariib/Lumenfall/actions/runs/'+runId);
  assert.equal(String(candidate.id),runId,'Candidate ID mismatch');
  assert.equal(candidate.path,'.github/workflows/build-android.yml','Candidate must come from Build Android APK');
  assert.equal(candidate.head_branch,'main','Candidate must be built from main');
  assert.equal(candidate.head_sha,sha,'Candidate commit must match the publication commit');
  assert.equal(candidate.event,'workflow_dispatch','Candidate must be a dispatched build');
  if(activeRun){
    assert.equal(candidate.status,'in_progress','Expected the current release workflow');
  }else{
    assert.equal(candidate.status,'completed','Wait for the candidate build to finish');
    assert.equal(candidate.conclusion,'success','Candidate build and Android tests must pass');
  }
  return releaseVersion(candidate.run_number);
}
function restoreScanCandidate(env,run=execFileSync){
  const runId=env.SCAN_CANDIDATE_RUN_ID.trim();
  const sha=env.GITHUB_SHA;
  assert.equal(env.GITHUB_REPOSITORY,'xariib/Lumenfall','Only the official repository may restore a scan candidate');
  assert.equal(env.GITHUB_REF,'refs/heads/main','Use integrated main to verify a scan candidate');
  assert.notEqual(env.SCAN_ONLY,'true','Create scan candidates from a fresh build');
  assert.match(sha||'',/^[0-9a-f]{40}$/,'Expected an exact main commit');
  const version=officialBuildVersion(runId,sha,endpoint=>JSON.parse(run('gh',['api',endpoint],{encoding:'utf8'})));
  const directory=fs.mkdtempSync(path.join(env.RUNNER_TEMP||os.tmpdir(),'lumenfall-scan-candidate-'));
  run('gh',['run','download',runId,'--repo',env.GITHUB_REPOSITORY,'--name','scan-apk-'+runId,'--dir',directory],{stdio:'inherit'});
  const apk=path.join(directory,'Lumenfall.apk');
  const read=name=>fs.readFileSync(path.join(directory,'release-evidence',name),'utf8').trim();
  const digest=createHash('sha256').update(fs.readFileSync(apk)).digest('hex');
  assert.equal(read('apk-sha256.txt').replace(/\s+/g,' '),digest+' Lumenfall.apk','Scan candidate checksum does not match APK');
  assert.equal(read('commit.txt'),sha,'Scan candidate receipt commit mismatch');
  assert.equal(read('version-code.txt'),String(version.versionCode),'Scan candidate receipt version mismatch');
  return {version,apk,runId};
}
module.exports={releaseVersion,publishedReleases,assertNewerThanPublished,officialBuildVersion,restoreScanCandidate,VERSION_CODE_BASE,HISTORICAL_VERSION_FLOOR};
if(require.main===module){
  assert.equal(process.env.GITHUB_REPOSITORY,'xariib/Lumenfall');
  if(process.env.SCAN_ONLY==='true')assert.equal(process.env.GITHUB_REF,'refs/heads/main','Create scan candidates from integrated main');
  const original=process.env.SCAN_CANDIDATE_RUN_ID?.trim()?restoreScanCandidate(process.env):null;
  const v=original?original.version:releaseVersion(process.env.GITHUB_RUN_NUMBER);
  const releases=publishedReleases(process.env.GITHUB_REPOSITORY);
  const floor=assertNewerThanPublished(v.versionCode,releases);
  if(process.argv[2]==='--check-published'){assert.equal(String(v.versionCode),process.env.EXPECTED_VERSION_CODE);console.log('Release version '+v.versionCode+' exceeds published floor '+floor);process.exit(0);}
  assert.equal(process.argv.length,2,'Unexpected version command argument');
  assert(process.env.GITHUB_ENV,'GitHub environment file required');
  fs.appendFileSync(process.env.GITHUB_ENV,`BUILD_NUMBER=${v.versionCode}\nEXPECTED_VERSION_CODE=${v.versionCode}\nEXPECTED_VERSION_NAME=${v.versionName}\n`);
  if(original){
    fs.appendFileSync(process.env.GITHUB_ENV,`SCAN_CANDIDATE_APK=${original.apk}\n`);
    fs.writeFileSync('release-evidence/scan-candidate-run-id.txt',original.runId+'\n');
  }
  console.log(JSON.stringify(v));
}

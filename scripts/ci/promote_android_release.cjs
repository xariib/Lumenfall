'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { officialBuildVersion, assertNewerThanPublished } = require('./android-release-version.cjs');

const repo = 'xariib/Lumenfall';
const releaseFiles = [
  'assets.json', 'apk-sha256.txt', 'emulator-upgrade.json', 'in-app-updater.json',
  'identity.txt', 'commit.txt', 'security.json', 'dependency-audit.json'
];

function promote(env, run = execFileSync) {
  const sha = env.GITHUB_SHA;
  assert.equal(env.GITHUB_REPOSITORY, repo, 'Only the official repository may publish');
  assert.equal(env.GITHUB_REF, 'refs/heads/main', 'Only integrated main may publish');
  assert.match(sha || '', /^[0-9a-f]{40}$/, 'Expected an exact main commit');
  assert.notEqual(env.SCAN_ONLY, 'true', 'Package-only builds stay unpublished');

  const requestedRun = env.CANDIDATE_RUN_ID?.trim() || '';
  const builtHere = !requestedRun && env.BUILD_JOB_RESULT === 'success';
  const candidateRunId = builtHere ? env.GITHUB_RUN_ID || '' : requestedRun;
  assert.match(candidateRunId, /^[1-9][0-9]*$/, 'Enter the signed candidate build run ID');

  assert.equal(run('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), sha, 'Checkout does not match the publication commit');
  const api = (...args) => JSON.parse(run('gh', ['api', ...args], { encoding: 'utf8' }));
  const verifiedVersion = officialBuildVersion(candidateRunId, sha, api, builtHere);

  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'lumenfall-android-promotion-'));
  run('gh', [
    'run', 'download', candidateRunId, '--repo', repo,
    '--name', 'signed-apk-' + candidateRunId, '--dir', directory
  ], { stdio: 'inherit' });

  const apk = path.join(directory, 'Lumenfall.apk');
  const receipts = path.join(directory, 'release-evidence');
  const read = name => fs.readFileSync(path.join(receipts, name), 'utf8').trim();
  const scanRunFile = 'scan-candidate-run-id.txt';
  const scanCandidateRunId = fs.existsSync(path.join(receipts, scanRunFile)) ? read(scanRunFile) : null;
  const { versionCode, versionName } = scanCandidateRunId === null ? verifiedVersion : officialBuildVersion(scanCandidateRunId, sha, api);
  const actualSha = createHash('sha256').update(fs.readFileSync(apk)).digest('hex');
  assert.equal(read('apk-sha256.txt').replace(/\s+/g, ' '), actualSha + ' Lumenfall.apk', 'Candidate checksum does not match APK');
  assert.equal(read('commit.txt'), sha, 'Candidate receipt commit mismatch');
  assert.equal(read('version-code.txt'), String(versionCode), 'Candidate receipt version mismatch');
  const runtime = JSON.parse(read('production-runtime.json'));
  assert.equal(runtime.status, 'PASS', 'Candidate retail Android launch must pass');
  assert.equal(runtime.apkSha256, actualSha, 'Retail Android receipt does not identify this APK');
  const requiredAssets = releaseFiles.map(name => path.join(receipts, name));
  for (const file of requiredAssets) assert(fs.statSync(file).isFile(), 'Missing release asset: ' + file);

  run(process.execPath, [path.join(__dirname, 'release-ci-gate.cjs')], { stdio: 'inherit', env });
  const published = api('--paginate', '--slurp', 'repos/' + repo + '/releases?per_page=100').flat();
  assertNewerThanPublished(versionCode, published);
  assert.equal(api('repos/' + repo + '/git/ref/heads/main').object.sha, sha, 'Main moved after the candidate was built');

  const releaseReceipt = path.join(receipts, 'release-verification.json');
  fs.writeFileSync(releaseReceipt, JSON.stringify({
    status: 'PASS',
    apkSha256: actualSha,
    candidateRunId,
    ...(scanCandidateRunId === null ? {} : { originalBuildRunId: scanCandidateRunId }),
    commit: sha,
    versionCode,
    versionName,
    recordedBy: env.GITHUB_ACTOR,
    recordedAt: new Date().toISOString()
  }, null, 2) + '\n');

  run('gh', [
    'release', 'create', 'android-' + versionCode, apk, ...requiredAssets, releaseReceipt,
    '--repo', repo, '--target', sha, '--latest',
    '--title', 'Lumenfall Android ' + versionName,
    '--notes', 'Update in Lumenfall through Settings → App updates → Check for updates. Tap Download & install and approve the Android prompt.\n\n' +
      'Signed Android update from ' + sha + '. The release verification and APK checksum are included with the download.'
  ], { stdio: 'inherit' });
}

module.exports = { promote };
if (require.main === module) promote(process.env);

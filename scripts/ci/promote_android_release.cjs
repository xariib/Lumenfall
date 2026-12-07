'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { releaseVersion, assertNewerThanPublished } = require('./android-release-version.cjs');

const repo = 'xariib/Lumenfall';
const workflow = '.github/workflows/build-android.yml';
const releaseFiles = [
  'assets.json', 'apk-sha256.txt', 'emulator-upgrade.json', 'in-app-updater.json',
  'identity.txt', 'commit.txt', 'security.json', 'dependency-audit.json'
];

function promote(env, run = execFileSync) {
  const sha = env.GITHUB_SHA;
  assert.equal(env.GITHUB_REPOSITORY, repo, 'Only the official repository may publish');
  assert.equal(env.GITHUB_REF, 'refs/heads/main', 'Only integrated main may publish');
  assert.match(sha || '', /^[0-9a-f]{40}$/, 'Expected an exact main commit');
  assert.equal(env.PLAY_PROTECT_GREEN, 'true', 'An explicit green Google Play Protect scan is required');

  const candidateRunId = env.CANDIDATE_RUN_ID?.trim() || '';
  const scannedSha = env.SCANNED_APK_SHA256?.trim().toLowerCase() || '';
  const evidence = env.PLAY_PROTECT_EVIDENCE?.trim() || '';
  assert.match(candidateRunId, /^[1-9][0-9]*$/, 'Enter the signed candidate build run ID');
  assert.match(scannedSha, /^[0-9a-f]{64}$/, 'Enter the SHA-256 of the APK that was scanned');
  assert(evidence.length > 0 && evidence.length <= 500, 'Enter a public-safe reference to the retained phone scan evidence');

  assert.equal(run('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), sha, 'Checkout does not match the publication commit');
  const api = (...args) => JSON.parse(run('gh', ['api', ...args], { encoding: 'utf8' }));
  const candidate = api('repos/' + repo + '/actions/runs/' + candidateRunId);
  assert.equal(String(candidate.id), candidateRunId, 'Candidate ID mismatch');
  assert.equal(candidate.path, workflow, 'Candidate must come from Build Android APK');
  assert.equal(candidate.head_branch, 'main', 'Candidate must be built from main');
  assert.equal(candidate.head_sha, sha, 'Candidate commit must match the publication commit');
  assert.equal(candidate.event, 'workflow_dispatch', 'Candidate must be a dispatched build');
  assert.equal(candidate.status, 'completed', 'Wait for the candidate build to finish');
  assert.equal(candidate.conclusion, 'success', 'Candidate build and Android tests must pass');
  const { versionCode, versionName } = releaseVersion(candidate.run_number);

  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'lumenfall-android-promotion-'));
  run('gh', [
    'run', 'download', candidateRunId, '--repo', repo,
    '--name', 'signed-apk-' + candidateRunId, '--dir', directory
  ], { stdio: 'inherit' });

  const apk = path.join(directory, 'Lumenfall.apk');
  const receipts = path.join(directory, 'release-evidence');
  const read = name => fs.readFileSync(path.join(receipts, name), 'utf8').trim();
  const actualSha = createHash('sha256').update(fs.readFileSync(apk)).digest('hex');
  assert.equal(actualSha, scannedSha, 'Play Protect scan SHA-256 does not match the candidate APK');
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

  const scanReceipt = path.join(receipts, 'play-protect.json');
  fs.writeFileSync(scanReceipt, JSON.stringify({
    result: 'GREEN',
    basis: 'Human confirmation of the Play Protect install-time scan',
    apkSha256: actualSha,
    candidateRunId,
    commit: sha,
    versionCode,
    versionName,
    recordedBy: env.GITHUB_ACTOR,
    recordedAt: new Date().toISOString(),
    evidence
  }, null, 2) + '\n');

  run('gh', [
    'release', 'create', 'android-' + versionCode, apk, ...requiredAssets, scanReceipt,
    '--repo', repo, '--target', sha, '--latest',
    '--title', 'Lumenfall Android ' + versionName,
    '--notes', 'Play Protect returned a green scan for this signed APK. See play-protect.json for the scan record and APK checksum.\n\n' +
      'Verified game update from ' + sha + '. Changes and exact-source validation are recorded in docs/PROJECT_STATE.md and the merged pull request. Existing progression, purchases, both save slots, package identity and signing certificate are retained. Back up in Settings before updating, then install Lumenfall.apk as an update without uninstalling. Exact WebView60, TalkBack and human pacing acceptance remain separate checks.'
  ], { stdio: 'inherit' });
}

module.exports = { promote };
if (require.main === module) promote(process.env);

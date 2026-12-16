'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { promote } = require('../../scripts/ci/promote_android_release.cjs');
const { restoreScanCandidate, publishedReleases, assertNewerThanPublished } = require('../../scripts/ci/android-release-version.cjs');

const sha = '1'.repeat(40);
const apk = Buffer.from('exact signed candidate fixture');
const digest = createHash('sha256').update(apk).digest('hex');
const env = {
  GITHUB_REPOSITORY: 'xariib/Lumenfall',
  GITHUB_REF: 'refs/heads/main',
  GITHUB_SHA: sha,
  GITHUB_ACTOR: 'release-operator',
  CANDIDATE_RUN_ID: '12345'
};
const candidate = {
  id: 12345,
  run_number: 211,
  path: '.github/workflows/build-android.yml',
  head_branch: 'main',
  head_sha: sha,
  event: 'workflow_dispatch',
  status: 'completed',
  conclusion: 'success'
};

// Use a real child process to reproduce the release history growing beyond 1 MiB.
const history = publishedReleases(env.GITHUB_REPOSITORY, (command, args, settings) => {
  assert.equal(command, 'gh');
  assert.deepEqual(args, ['api', '--paginate', '--slurp', 'repos/xariib/Lumenfall/releases?per_page=100']);
  const script = "process.stdout.write(JSON.stringify([[{body:'x'.repeat(1100000),assets:[]}],[{tag_name:'android-1000242',assets:[{name:'Lumenfall.apk'}]}]]))";
  return require('node:child_process').execFileSync(process.execPath, ['-e', script], settings);
});
assert.equal(assertNewerThanPublished(1000243, history), 1000242);
assert.throws(() => assertNewerThanPublished(1000242, history), /versionCode must exceed/);
assert.throws(() => publishedReleases(env.GITHUB_REPOSITORY, () => '[[],null]'), /complete release pages/);

function exercise(options = {}, expectedError) {
  let directory;
  let publication;
  let testedIntegratedCommit = false;

  function run(command, args, settings) {
    if (command === 'git') {
      assert.deepEqual(args, ['rev-parse', 'HEAD']);
      return (options.checkout || sha) + '\n';
    }
    if (command === process.execPath) {
      assert.equal(path.basename(args[0]), 'release-ci-gate.cjs');
      if (options.ciFailure) throw Error('Integrated release validation failed');
      testedIntegratedCommit = true;
      return;
    }
    assert.equal(command, 'gh');
    if (args[0] === 'api') {
      switch (args.at(-1)) {
        case 'repos/xariib/Lumenfall/actions/runs/12345':
          return JSON.stringify({ ...candidate, ...options.run });
        case 'repos/xariib/Lumenfall/actions/runs/12344':
          return JSON.stringify({ ...candidate, id: 12344, ...options.scanRun });
        case 'repos/xariib/Lumenfall/git/ref/heads/main':
          return JSON.stringify({ object: { sha: options.main || sha } });
        case 'repos/xariib/Lumenfall/releases?per_page=100':
          assert(settings.maxBuffer > 1100000, 'Promotion must read the same large history');
          return JSON.stringify([[{
            tag_name: 'android-' + (options.publishedVersion || 1000210),
            assets: [{ name: 'Lumenfall.apk' }]
          }]]);
      }
    }

    if (args[0] === 'run') {
      assert.deepEqual(args.slice(0, -1), [
        'run', 'download', '12345', '--repo', env.GITHUB_REPOSITORY,
        '--name', 'signed-apk-12345', '--dir'
      ]);
      if (options.scanOnly) throw Error('Verified signed APK artifact was not found');
      directory = args.at(-1);
      const receipts = path.join(directory, 'release-evidence');
      fs.mkdirSync(receipts);
      fs.writeFileSync(path.join(directory, 'Lumenfall.apk'), options.apk || apk);
      const files = {
        'assets.json': '{}',
        'apk-sha256.txt': digest + '  Lumenfall.apk\n',
        'emulator-upgrade.json': '{}',
        'in-app-updater.json': '{}',
        'identity.txt': 'verified build identity',
        'commit.txt': sha + '\n',
        'security.json': '{}',
        'dependency-audit.json': '{}',
        'version-code.txt': '1000211\n',
        'production-runtime.json': JSON.stringify({ status: 'PASS', apkSha256: digest }),
        ...options.files
      };
      for (const [name, content] of Object.entries(files)) {
        if (content !== null) fs.writeFileSync(path.join(receipts, name), content);
      }
      return;
    }

    assert.deepEqual(args.slice(0, 3), ['release', 'create', 'android-1000211']);
    assert(testedIntegratedCommit, 'Integrated CI must pass before publishing');
    assert.deepEqual(fs.readFileSync(args[3]), apk, 'Publish the candidate bytes');
    assert(args.includes('--latest'), 'Publish into the stable in-game feed');
    assert(args.some(arg => arg.endsWith('apk-sha256.txt')), 'Publish the updater checksum with the APK');
    assert.deepEqual(args.slice(args.indexOf('--target'), args.indexOf('--target') + 2), ['--target', sha]);
    const receiptPath = args.find(arg => arg.endsWith('release-verification.json'));
    publication = JSON.parse(fs.readFileSync(receiptPath, 'utf8'));
  }

  try {
    const invoke = () => promote({ ...env, ...options.env }, run);
    if (expectedError) {
      assert.throws(invoke, expectedError);
      assert.equal(publication, undefined, 'Rejected candidate must never publish');
      return;
    }
    invoke();
    assert.equal(publication.status, 'PASS');
    assert.equal(publication.apkSha256, digest);
    assert.equal(publication.candidateRunId, env.CANDIDATE_RUN_ID);
    assert.equal(publication.originalBuildRunId, options.files?.['scan-candidate-run-id.txt']?.trim());
    assert.equal(publication.versionName, '0.2.211', 'The promotion run must use the original build version');
  } finally {
    if (directory) {
      assert.equal(path.dirname(directory), fs.realpathSync(os.tmpdir()));
      assert.match(path.basename(directory), /^lumenfall-android-promotion-/);
      fs.rmSync(directory, { recursive: true, force: true });
    }
  }
}

exercise();
exercise({ run: { run_number: 212 }, files: { 'scan-candidate-run-id.txt': '12344\n' } });
const sameRunEnv = { CANDIDATE_RUN_ID: '', GITHUB_RUN_ID: '12345', BUILD_JOB_RESULT: 'success' };
exercise({ env: sameRunEnv, run: { status: 'in_progress', conclusion: null } });
const negatives = [
  [{ env: { SCAN_ONLY: 'true' } }, /Package-only builds stay unpublished/],
  [{ env: { ...sameRunEnv, BUILD_JOB_RESULT: 'failure' } }, /build run ID/],
  [{ env: { ...sameRunEnv, BUILD_JOB_RESULT: 'skipped' } }, /build run ID/],
  [{ env: sameRunEnv }, /Expected the current release workflow/],
  [{ env: { CANDIDATE_RUN_ID: '--help' } }, /build run ID/],
  [{ env: { GITHUB_REF: 'refs/heads/test' } }, /integrated main/],
  [{ checkout: '2'.repeat(40) }, /Checkout does not match/],
  [{ run: { conclusion: 'failure' } }, /Android tests must pass/],
  [{ run: { status: 'in_progress' } }, /build to finish/],
  [{ run: { path: 'other.yml' } }, /Build Android APK/],
  [{ run: { head_branch: 'test' } }, /built from main/],
  [{ run: { head_sha: '2'.repeat(40) } }, /publication commit/],
  [{ scanOnly: true }, /Verified signed APK artifact was not found/],
  [{ files: { 'scan-candidate-run-id.txt': '12344\n' }, scanRun: { head_sha: '2'.repeat(40) } }, /publication commit/],
  [{ apk: Buffer.from('different APK') }, /checksum does not match/],
  [{ files: { 'apk-sha256.txt': '2'.repeat(64) + '  Lumenfall.apk' } }, /checksum does not match/],
  [{ files: { 'commit.txt': '2'.repeat(40) } }, /receipt commit mismatch/],
  [{ files: { 'version-code.txt': '1000212' } }, /receipt version mismatch/],
  [{ files: { 'production-runtime.json': '{"status":"PASS","apkSha256":"other"}' } }, /receipt does not identify/],
  [{ files: { 'identity.txt': null } }, /ENOENT/],
  [{ ciFailure: true }, /Integrated release validation failed/],
  [{ publishedVersion: 1000211 }, /versionCode must exceed/],
  [{ main: '2'.repeat(40) }, /Main moved/]
];
for (const [options, expectedError] of negatives) exercise(options, expectedError);

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'lumenfall-scan-test-'));
try {
  function restore(options = {}) {
    return restoreScanCandidate({ ...env, SCAN_CANDIDATE_RUN_ID: '12345', RUNNER_TEMP: scratch }, (command, args) => {
      assert.equal(command, 'gh');
      if (args[0] === 'api') return JSON.stringify({ ...candidate, ...options.run });
      assert.deepEqual(args.slice(0, -1), [
        'run', 'download', '12345', '--repo', env.GITHUB_REPOSITORY, '--name', 'scan-apk-12345', '--dir'
      ]);
      const directory = args.at(-1), receipts = path.join(directory, 'release-evidence');
      fs.mkdirSync(receipts);
      fs.writeFileSync(path.join(directory, 'Lumenfall.apk'), options.apk || apk);
      fs.writeFileSync(path.join(receipts, 'apk-sha256.txt'), digest + '  Lumenfall.apk\n');
      fs.writeFileSync(path.join(receipts, 'version-code.txt'), options.version || '1000211\n');
      fs.writeFileSync(path.join(receipts, 'commit.txt'), sha + '\n');
    });
  }
  const restored = restore();
  assert.equal(restored.version.versionName, '0.2.211');
  assert.deepEqual(fs.readFileSync(restored.apk), apk);
  assert.throws(() => restore({ apk: Buffer.from('different APK') }), /checksum does not match/);
  assert.throws(() => restore({ version: '1000212' }), /version mismatch/);
  assert.throws(() => restore({ run: { head_sha: '2'.repeat(40) } }), /publication commit/);
} finally {
  assert.equal(path.dirname(scratch), fs.realpathSync(os.tmpdir()));
  assert.match(path.basename(scratch), /^lumenfall-scan-test-/);
  fs.rmSync(scratch, { recursive: true, force: true });
}

const workflowText = fs.readFileSync('.github/workflows/build-android.yml', 'utf8');
assert.match(workflowText, /build-apk:\s*if: '!inputs\.publish \|\| !inputs\.candidate_run_id'/);
assert.match(workflowText, /publish-apk:\s*needs: build-apk\s+if: \$\{\{ !cancelled\(\) && inputs\.publish/);
assert.match(workflowText, /name: Retain unpublished signed APK\s+if: inputs\.scan_only/);
assert.match(workflowText, /name: Preserve verified build\s+if: '!inputs\.scan_only'/);
assert.match(workflowText, /BUILD_JOB_RESULT: \$\{\{ needs\.build-apk\.result \}\}/);
assert.doesNotMatch(workflowText, /play_protect_|scanned_apk_sha256/i);
assert.match(workflowText, /run: node scripts\/ci\/promote_android_release\.cjs/);
assert.doesNotMatch(workflowText, /gh release create/);
console.log('PASS: publish exact verified APK bytes to the stable feed, ' + negatives.length + ' release rejection controls');

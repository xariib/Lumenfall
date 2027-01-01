'use strict';

// Only this verified historical lock is covered by DEPENDABOT_ARCHIVES_001.
const legacyLock = 'd7809aa6d3528884fae3c250614b2d339cc3808d8c4363e7f127e746aacc3174';

function warnArchivedDependencies(verifiedRows) {
  const paths = verifiedRows.filter(row => row.sha256 === legacyLock)
    .map(row => row.original_path || row.path);
  if (!paths.length) return;
  console.warn('Arkiv med kendte sårbarheder i ' + paths.join(', ') +
    '. Undgå npm ci og npm install i arkivet. Brug mobile/package-lock.json fra aktuel main til Android-builds.');
}

module.exports = { warnArchivedDependencies };

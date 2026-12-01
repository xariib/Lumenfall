'use strict';

// Runs inside the existing source-bound Rift browser fixture.
module.exports = async function checkEnemyPortraits(zoneIndex) {
  const ns = 'http://www.w3.org/2000/svg';
  const glyph = document.querySelector('#enemy-glyph');
  const art = glyph.querySelector('.creature-art');
  const use = art.querySelector('use');
  const stage = document.querySelector('#enemy-stage');
  const ring = stage.querySelector('.rift-cosmetic-aura');
  const theme = stage.dataset.riftTheme;
  const rim = Array.from(document.querySelectorAll('#rift-ring-' + theme + ' circle[cx="160"][cy="160"]'))
    .sort((a, b) => a.r.baseVal.value - b.r.baseVal.value)[0];
  const rimRadius = rim.r.baseVal.value - Number(rim.getAttribute('stroke-width')) / 2;
  const species = ENEMY_NOUN.map(noun => noun.toLowerCase());
  const depths = new Map();
  for (let d = 1; d <= RIFT_ZONE_SPAN * RIFT_ZONES.length * species.length; d++) {
    if (riftZoneFor(d).index % RIFT_ZONES.length !== zoneIndex) continue;
    const key = species[(d * 7) % species.length] + '/' + isBoss(d);
    if (!depths.has(key)) depths.set(key, d);
  }
  if (depths.size !== species.length * 2) throw Error('Incomplete enemy and boss fixture in region ' + zoneIndex);

  // Rasterize the original paths on a padded canvas. A clipped symbol viewport
  // or a box measured after clipping would lose the very tips we need to see.
  async function readInk(id) {
    const symbol = document.getElementById('creature-' + id);
    const vb = symbol.viewBox.baseVal;
    if (vb.x || vb.y || vb.width !== 160 || vb.height !== 160) throw Error('Unexpected enemy coordinate system ' + id);
    const pad = 24, size = 160 + pad * 2;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const svg = '<svg xmlns="' + ns + '" width="' + size + '" height="' + size + '" viewBox="-' + pad + ' -' + pad + ' ' + size + ' ' + size + '" style="--creature-color:white">' + symbol.innerHTML + '</svg>';
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    ctx.drawImage(img, 0, 0);
    const pixels = ctx.getImageData(0, 0, size, size).data;
    const edge = [], probes = [];
    for (let y = 0; y < size; y++) {
      let left = size, right = -1;
      for (let x = 0; x < size; x++) {
        if (pixels[(y * size + x) * 4 + 3] < 12) continue;
        if (x < pad || x >= size - pad || y < pad || y >= size - pad) throw Error('Source ink outside symbol ' + id);
        left = Math.min(left, x); right = x;
      }
      if (right < left) continue;
      for (const x of [left - pad, right + 1 - pad]) edge.push([x, y - pad], [x, y + 1 - pad]);
      if (y % 6 === 0) {
        for (const x of [left, left + 2, (left + right) >> 1, right - 2, right]) probes.push([x + .5 - pad, y + .5 - pad]);
      }
    }
    if (!edge.length) throw Error('Empty enemy ' + id);
    return {edge, probes};
  }
  if (!window.riftPortraitInk) {
    window.riftPortraitInk = new Map(await Promise.all(species.map(async id => [id, await readInk(id)])));
  }
  const oldPointer = use.style.pointerEvents;
  use.style.pointerEvents = 'visiblePainted';
  let minimum = Infinity, poses = 0, expectedHits = 0;
  const crests = new Map();
  try {
    for (const d of depths.values()) {
      state.depth = d; spawnEnemy(false); state.enemyIsLuminous = d % 3 === 0; updateBattleFast();
      const id = glyph.dataset.creature, ink = window.riftPortraitInk.get(id);
      const crest = glyph.classList.contains('boss') && Array.from(glyph.querySelectorAll('.boss-crest')).find(el => getComputedStyle(el).display !== 'none');
      if (glyph.classList.contains('boss') && !crest) throw Error('Missing visible boss crest at Rift ' + d);
      if (crest && !crests.has(crest)) {
        const points = [];
        for (const path of crest.querySelectorAll('path')) {
          const length = path.getTotalLength();
          for (let i = 0; i <= Math.ceil(length); i++) {
            const p = path.getPointAtLength(Math.min(i, length)); points.push([p.x, p.y]);
          }
        }
        crests.set(crest, points);
      }
      for (const [hit, fraction] of [[false, 0], [false, .5], [true, 0], [true, .5], [true, 1]]) {
        stage.classList.toggle('hit', hit);
        for (const el of [stage, glyph, art, use]) for (const a of el.getAnimations()) {
          a.pause(); a.currentTime = a.effect.getTiming().duration * fraction;
        }
        const m = use.getScreenCTM(), r = ring.getScreenCTM();
        const cx = r.a * 160 + r.c * 160 + r.e, cy = r.b * 160 + r.d * 160 + r.f;
        const radius = Math.hypot(r.a, r.b) * rimRadius;
        function measure(points, matrix, stroke) {
          for (const [x, y] of points) {
            const dx = matrix.a * x + matrix.c * y + matrix.e - cx, dy = matrix.b * x + matrix.d * y + matrix.f - cy;
            minimum = Math.min(minimum, radius - Math.hypot(dx, dy) - stroke);
          }
        }
        measure(ink.edge, m, 0);
        if (crest) measure(crests.get(crest), crest.getScreenCTM(), parseFloat(getComputedStyle(crest.querySelector('path')).strokeWidth) / 2);
        if (minimum < 2) throw Error('Ink or crest crosses inner rim: ' + id + ', Rift ' + d + ', ' + minimum + 'px');
        poses++;
        if (hit || fraction !== 0) continue;
        // Compare native painted hit tests at identical subpixel positions in
        // the same layout, first as shipped and then with regional clips lifted.
        const probe = ([x,y]) => document.elementsFromPoint(m.a*x + m.c*y + m.e, m.b*x + m.d*y + m.f).includes(use);
        const visible = ink.probes.map(probe);
        const clips = [];
        for (let el = use; el && el !== stage.parentNode; el = el.parentNode) {
          if (getComputedStyle(el).clipPath !== 'none') clips.push([el, el.style.getPropertyValue('clip-path'), el.style.getPropertyPriority('clip-path')]);
        }
        if (clips.length) {
          try {
            for (const [el] of clips) el.style.setProperty('clip-path', 'none', 'important');
            const missing = ink.probes.find((p,i) => !visible[i] && probe(p));
            if (missing) throw Error('Masked enemy detail: ' + id + ', Rift ' + d + ', region ' + zoneIndex + ', point ' + missing);
          } finally {
            for (const [el,value,priority] of clips) el.style.setProperty('clip-path', value, priority);
          }
        }
        const hits = visible.filter(Boolean).length;
        if (!hits) throw Error('Unpainted portrait ' + id);
        expectedHits += hits;
      }
      stage.classList.remove('hit');
    }
  } finally {
    use.style.pointerEvents = oldPointer; stage.classList.remove('hit');
    for (const el of [stage, glyph, art, use]) for (const a of el.getAnimations()) a.play();
  }
  return {theme, zoneIndex, species:species.length, encounters:depths.size, poses, expectedHits, minimumRoomPx:Number(minimum.toFixed(2))};
};

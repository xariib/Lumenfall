'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const scenes = require('./scenes.cjs');

const output = path.resolve(process.argv[2] || 'trailer-render');
const destination = path.resolve(process.argv[3] || path.join(output, 'Lumenfall Gameplay Trailer.mp4'));
const fps = 30;
const ffmpeg = process.env.TRAILER_FFMPEG || 'ffmpeg';

function run(args) {
  const result = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { cwd: output, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('FFmpeg failed with exit status ' + result.status);
}

for (const scene of scenes) {
  const end = scene.id === 'end';
  const drift = end ? '0.00049' : '0.00026';
  const background = "[0:v]scale=2560:1440,zoompan=z='1.010+on*" + drift + "':" +
    "x='(iw-iw/zoom)*.54':y='(ih-ih/zoom)*.41':d=" + scene.seconds * fps +
    ':s=1920x1080:fps=' + fps + ',format=yuv420p[scenery]';
  const args = ['-filter_complex_threads', '2', '-i', scene.id + '-background.png',
    '-loop', '1', '-framerate', String(fps), '-i', scene.id + '-lettering.png'];
  const art = '[scenery][1:v]overlay=shortest=1[art]';
  let filter = [background, art];
  if (end) {
    filter.push('[art]fade=t=in:st=0:d=0.30,fade=t=out:st=4.46:d=0.54[video]');
  } else {
    args.push('-f', 'concat', '-safe', '0', '-i', scene.id + '/frames.ffconcat');
    const x = scene.side === 'left' ? 216 : scene.wide ? 1120 : 1234;
    const y = scene.wide ? 95 : 72;
    const picture = scene.wide ? 'crop=390:570:0:126,scale=608:890' : 'scale=468:936';
    filter.push('[2:v]fps=30,' + picture + ':flags=lanczos,setsar=1[game]');
    const intro = scene.id === 'opening' ? ',fade=t=in:st=0:d=0.28' : '';
    filter.push('[art][game]overlay=x=' + x + ':y=' + y + ':eof_action=repeat' + intro + '[video]');
  }
  run([...args, '-filter_complex', filter.join(';'), '-map', '[video]', '-an',
    '-frames:v', String(scene.seconds * fps), '-c:v', 'libx264', '-preset', 'fast',
    '-crf', '17', '-pix_fmt', 'yuv420p', '-threads', '5', scene.id + '.mp4']);
  console.log(scene.id + ' encoded');
}
fs.writeFileSync(path.join(output, 'timeline.txt'), scenes.map(scene => "file '" + scene.id + ".mp4'").join('\n') + '\n');

run(['-f', 'concat', '-safe', '0', '-i', 'timeline.txt', '-i', 'score.wav',
  '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
  '-af', 'aformat=channel_layouts=stereo,loudnorm=I=-16:LRA=9:TP=-1.5,aresample=48000:ochl=stereo', '-ac', '2', '-c:a', 'aac', '-b:a', '192k',
  '-movflags', '+faststart', '-metadata', 'title=Lumenfall | Gameplay Trailer',
  '-shortest', destination]);
console.log(destination);

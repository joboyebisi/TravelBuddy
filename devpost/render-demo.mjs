import {copyFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const tools = process.argv[2];
if (!tools) throw new Error('Pass the media workspace containing FFmpeg and the rendered audio.');
const ffmpeg = join(tools, 'node_modules', '@ffmpeg-installer', 'win32-x64', 'ffmpeg.exe');
const media = fileURLToPath(new URL('./media/', import.meta.url));
const work = join(tools, 'render');
mkdirSync(work, {recursive: true});
const fonts = join(process.env.WINDIR, 'Fonts');
copyFileSync(join(fonts, 'segoeui.ttf'), join(work, 'body.ttf'));
copyFileSync(join(fonts, 'segoeuib.ttf'), join(work, 'heading.ttf'));

const plan = [
  {title: 'Travel Buddy', copy: 'Find your train.\nThen discover what’s around you.', shots: ['01-destination']},
  {title: 'Where are you\ngoing?', copy: 'Russell Square\nSay a place or choose it by hand.\nConfirm before the journey starts.', shots: ['02-voice']},
  {title: 'Platform 2', copy: 'Line: Piccadilly\nDirection: westbound\nYour stop: Holborn\n\n“Train towards…” is the name\nto check on the platform display.', shots: ['03-platform']},
  {title: 'Follow the signs', copy: 'One instruction at a time.\n\nPreview rehearses the arrows.\nAt the station, follow its signs\nand confirm the platform.', shots: ['04-signs', '05-board']},
  {title: 'A story while\nyou wait', copy: 'In 1906, Leslie Green gave\nLondon’s Tube a recognisable face.\n\nSource: Historic England', shots: ['06-station-story']},
  {title: 'One stop\nto Holborn', copy: 'Confirm boarding and arrival.\nHelp keeps your place.\n\nThen walk to the museum entrance\non Great Russell Street.', shots: ['08-ride', '09-help', '11-exit']},
  {title: 'Look up', copy: 'British Museum · Great Court\n\nThe story starts when the\ntraveller has time to explore.', shots: ['12-museum', '13-chapter']},
  {title: 'Travel Buddy', copy: 'Lens Studio Preview · SPECS\nLive TfL arrivals · Two directions\n\nGitHub / joboyebisi / TravelBuddy', shots: ['12-museum']},
];

function run(args, allowFailure = false) {
  const result = spawnSync(ffmpeg, args, {cwd: work, encoding: 'utf8', windowsHide: true});
  if (result.status !== 0 && !allowFailure) throw new Error(result.stderr || `FFmpeg failed: ${result.error}`);
  return result.stderr;
}

function duration(path) {
  const parts = run(['-hide_banner', '-i', path], true).match(/Duration: (\d+):(\d+):(\d+\.\d+)/);
  if (!parts) throw new Error(`Cannot read duration of ${path}`);
  return +parts[1] * 3600 + +parts[2] * 60 + +parts[3];
}

function textLayer(file, font, size, color, x, y, gap) {
  return `drawtext=fontfile=${font}.ttf:textfile=${file}.txt:fontsize=${size}:fontcolor=${color}:x=${x}:y=${y}:line_spacing=${gap}`;
}

const audio = plan.map((_, i) => join(tools, 'audio', `chapter-${i + 1}.mp3`));
const lengths = audio.map(duration);
const speech = lengths.reduce((total, value) => total + value, 0);
const tempo = Math.max(1, speech / 157);
const pause = Math.min(3.6, (174 - speech / tempo) / plan.length);
const footage = join(tools, 'preview-recording.mp4');

for (const [index, chapter] of plan.entries()) {
  const total = lengths[index] / tempo + pause;
  const useFootage = index === 1 && existsSync(footage);
  const sources = useFootage ? [footage] : chapter.shots.map(name => join(media, `${name}.png`));
  const inputs = sources.flatMap(path => useFootage ? ['-stream_loop', '-1', '-i', path] : ['-loop', '1', '-framerate', '24', '-i', path]);
  const take = total / sources.length;
  const images = sources.map((_, i) => `[${i}:v]scale=612:642:force_original_aspect_ratio=decrease,` +
    `pad=612:642:(ow-iw)/2:(oh-ih)/2:color=0x101d30,setsar=1,fps=24,trim=duration=${take.toFixed(3)},setpts=PTS-STARTPTS[v${i}]`).join(';');
  const combined = sources.length === 1 ? '[v0]null[preview]' :
    `${sources.map((_, i) => `[v${i}]`).join('')}concat=n=${sources.length}:v=1:a=0[preview]`;
  writeFileSync(join(work, 'title.txt'), chapter.title);
  writeFileSync(join(work, 'body.txt'), chapter.copy);
  writeFileSync(join(work, 'eyebrow.txt'), 'LONDON  /  PICCADILLY LINE');
  writeFileSync(join(work, 'footer.txt'), 'RECORDED IN LENS STUDIO PREVIEW');
  const overlay = ['[base][preview]overlay=646:30', 'drawbox=x=58:y=133:w=78:h=4:color=0x58d8ef:t=fill',
    textLayer('eyebrow', 'heading', 19, '0x58d8ef', 58, 94, 8),
    textLayer('title', 'heading', 64, 'white', 54, 171, 8),
    textLayer('body', 'body', 29, '0xc7d8e9', 58, 382, 13),
    textLayer('footer', 'heading', 14, '0x8ba9bd', 58, 661, 7)].join(',');
  const graph = `${images};${combined};color=0x101d30:s=1280x720:r=24[base];${overlay}[out]`;
  run(['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-i', audio[index], '-filter_complex', graph,
    '-map', '[out]', '-map', `${sources.length}:a`, '-af', `atempo=${tempo.toFixed(4)},adelay=600,apad`,
    '-t', total.toFixed(3), '-c:v', 'libx264', '-threads', '3', '-preset', 'fast', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-ar', '48000', '-b:a', '128k', `scene-${index}.mp4`]);
  console.log(`Rendered ${chapter.title.replace(/\n/g, ' ')} (${total.toFixed(1)} seconds)`);
}

const list = plan.map((_, index) => `file 'scene-${index}.mp4'`).join('\n');
writeFileSync(join(work, 'timeline.txt'), list);
const output = join(media, 'travel-buddy-demo.mp4');
run(['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'timeline.txt', '-c', 'copy', '-movflags', '+faststart', output]);
console.log(`Exported ${output} (${duration(output).toFixed(2)} seconds)`);

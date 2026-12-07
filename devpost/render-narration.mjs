import {createRequire} from 'node:module';
import {mkdir, readFile, stat} from 'node:fs/promises';
import {join} from 'node:path';

const [toolDirectory, outputDirectory] = process.argv.slice(2);
if (!toolDirectory || !outputDirectory) {
  throw new Error('Pass the directory containing node-edge-tts and an output directory.');
}
const require = createRequire(join(toolDirectory, 'package.json'));
const {EdgeTTS} = require('node-edge-tts');
const script = await readFile(new URL('./demo-script.md', import.meta.url), 'utf8');
const chapters = script.split(/^## /m).slice(1).map(part => part.slice(part.indexOf('\n') + 1).trim());
const rates = ['-12%', '-11%', '-9%', '-11%', '-14%', '-10%', '-14%', '-13%'];
await mkdir(outputDirectory, {recursive: true});

for (const [index, text] of chapters.entries()) {
  const speech = text.replace(/\bTfL\b/g, 'T F L');
  const narrator = new EdgeTTS({voice: 'en-GB-SoniaNeural', lang: 'en-GB', rate: rates[index], timeout: 25000});
  const output = join(outputDirectory, `chapter-${index + 1}.mp3`);
  await narrator.ttsPromise(speech, output);
  const {size} = await stat(output);
  if (size < 1000) throw new Error(`Chapter ${index + 1} produced no usable audio`);
  console.log(`Narration chapter ${index + 1}: ${size} bytes`);
}

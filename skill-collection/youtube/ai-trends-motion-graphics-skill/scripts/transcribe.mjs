// Usage: node scripts/transcribe.mjs <video.mp4> <out.json>
// Extracts 16kHz wav, runs whisper.cpp with word-level timestamps.
import path from "node:path";
import fs from "node:fs";
import { execSync } from "node:child_process";
import {
  installWhisperCpp,
  downloadWhisperModel,
  transcribe,
  toCaptions,
} from "@remotion/install-whisper-cpp";

const [, , input, output] = process.argv;
const whisperPath = path.join(process.cwd(), "whisper.cpp");
const model = "medium.en";

await installWhisperCpp({ to: whisperPath, version: "1.5.5" });
await downloadWhisperModel({ model, folder: whisperPath });

const wav = path.join(process.cwd(), "tmp-audio.wav");
execSync(`ffmpeg -y -v error -i "${input}" -ar 16000 -ac 1 "${wav}"`);

const result = await transcribe({
  inputPath: wav,
  whisperPath,
  whisperCppVersion: "1.5.5",
  model,
  tokenLevelTimestamps: true,
});
const { captions } = toCaptions({ whisperCppOutput: result });
fs.writeFileSync(output, JSON.stringify(captions, null, 1));
fs.unlinkSync(wav);
console.log(`Wrote ${captions.length} words to ${output}`);

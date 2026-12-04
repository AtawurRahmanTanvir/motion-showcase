#!/usr/bin/env node
/** Final-export evidence collector. Node built-ins + ffmpeg + ffprobe; no shell. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

const HELP = `Usage:
  node scripts/verify-video.mjs <video> --duration 15 --fps 60 \\
    --width 1920 --height 1080 --out <new-directory> \\
    [--allow-silent] [--at '1.5,4.7,8.2,12.4'] [--caption 'Brand film v1']

Requires Node.js 18+, ffprobe and ffmpeg on PATH. An existing nonempty output
directory is always refused. Omit --out to create a unique directory next to the
video. --at lists known transition centers; each receives before/at/after frames.
--caption is a plain-text manifest label. No font installation is needed.
Exit 0: automated checks passed; human visual/audio acceptance is STILL PENDING.
Exit 1: metadata mismatch or evidence/diagnostic failure. Exit 2: invalid input.
`;

function parseArgs(args) {
  if (args.includes('--help') || args.includes('-h')) return { help: true };
  const values = {}, flags = new Set(['--allow-silent']);
  const options = new Set(['--duration', '--fps', '--width', '--height', '--out', '--at', '--caption']);
  let video;
  for (let i = 0; i < args.length; i++) {
    const item = args[i];
    if (flags.has(item)) values[item.slice(2)] = true;
    else if (options.has(item)) {
      if (i + 1 >= args.length || args[i + 1].startsWith('--')) throw new Error(`Missing value for ${item}`);
      values[item.slice(2)] = args[++i];
    } else if (item.startsWith('--')) throw new Error(`Unknown option: ${item}`);
    else if (!video) video = item;
    else throw new Error('Only one video input is accepted. Quote paths containing spaces.');
  }
  if (!video) throw new Error('A video file is required.');
  for (const key of ['duration', 'fps', 'width', 'height']) {
    const value = Number(values[key]);
    if (!Number.isFinite(value) || value <= 0) throw new Error(`--${key} must be a positive number.`);
    if (['width', 'height'].includes(key) && !Number.isInteger(value)) throw new Error(`--${key} must be an integer.`);
    values[key] = value;
  }
  values.at = values.at === undefined ? [] : values.at.split(',').map(item => {
    if (!item.trim()) throw new Error('--at requires comma-separated seconds.');
    const value = Number(item);
    if (!Number.isFinite(value) || value < 0) throw new Error('--at requires nonnegative seconds.');
    return value;
  });
  if (values.at.length > 80) throw new Error('--at accepts at most 80 transition centers.');
  return { ...values, video: path.resolve(video) };
}

let args;
try { args = parseArgs(process.argv.slice(2)); }
catch (error) { console.error(`${error.message}\n\n${HELP}`); process.exit(2); }
if (args.help) { console.log(HELP); process.exit(0); }

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const out = args.out ? path.resolve(args.out) : path.join(path.dirname(args.video), `${path.parse(args.video).name}-verification-${timestamp}`);
try {
  if (!fs.statSync(args.video).isFile()) throw new Error('Input must be a regular file.');
  if (fs.existsSync(out)) {
    if (!fs.statSync(out).isDirectory() || fs.readdirSync(out).length) throw new Error('Output directory must be empty. Choose a new --out; no files were replaced.');
  } else fs.mkdirSync(out, { recursive: true });
} catch (error) { console.error(error.code === 'ENOENT' ? 'Input video does not exist.' : safeErrorText(error.message)); process.exit(2); }

// Reports contain basenames and paths relative to this output directory only.
const report = {
  schemaVersion: 1, generator: 'cinematic-brand-film/verify-video', createdAt: new Date().toISOString(),
  input: { file: path.basename(args.video), caption: args.caption || '' },
  expected: { durationSeconds: args.duration, fps: args.fps, width: args.width, height: args.height, audioRequired: !args['allow-silent'] },
  status: 'running', automatedPassed: false,
  stages: {
    metadata: { status: 'pending', checks: [] },
    visualEvidence: { status: 'pending' },
    signalDiagnostics: { status: 'pending' },
    humanReview: { status: 'pending', required: ['Inspect stable and transition frames from the final MP4.', 'Play the full export to judge motion, pacing, typography, branding and sound.', 'Inspect a crop of the animated 3D region if a static background obscures failures.'] }
  }
};
const writeJSON = (name, value) => fs.writeFileSync(path.join(out, name), JSON.stringify(value, null, 2) + '\n');
const number = value => { const n = Number(value); return value !== undefined && value !== null && value !== '' && Number.isFinite(n) ? n : null; };
const rational = value => { const [a, b = '1'] = String(value || '').split('/').map(Number); return Number.isFinite(a / b) && b !== 0 ? a / b : null; };
const rounded = value => Math.round(value * 1e6) / 1e6;

function safeErrorText(text) {
  let safe = String(text || '');
  for (const target of [args.video, out, os.homedir(), process.cwd()].sort((a, b) => b.length - a.length)) {
    if (target.length > 2) safe = safe.split(target).join(target === args.video ? path.basename(args.video) : '[local]');
  }
  return safe.slice(-1800);
}

function run(tool, parameters) {
  const result = spawnSync(tool, parameters, { encoding: 'utf8', shell: false, windowsHide: true, maxBuffer: 32 * 1024 * 1024 });
  if (result.error || result.status !== 0) {
    // Save a portable error code, never a raw tool log containing personal paths.
    console.error(`${tool}: ${safeErrorText(result.stderr || result.error?.code)}`);
    throw new Error(`${tool} failed (${result.error?.code || result.status || 'unknown'}).`);
  }
  return result;
}

function check(name, actual, expected, passed, note) {
  report.stages.metadata.checks.push({ name, actual, expected, status: passed ? 'passed' : 'failed', ...(note ? { note } : {}) });
}

let video, audio, duration;
try {
  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'format=duration:stream=index,codec_type,codec_name,width,height,avg_frame_rate,r_frame_rate,duration,nb_frames,nb_read_frames,sample_rate,channels,start_time', '-of', 'json', args.video]).stdout);
  writeJSON('probe.json', probe);
  video = probe.streams?.find(stream => stream.codec_type === 'video');
  audio = probe.streams?.find(stream => stream.codec_type === 'audio');
  check('videoTrack', Boolean(video), true, Boolean(video));
  if (!video) throw new Error('No video track was found.');
  duration = number(video.duration) ?? number(probe.format?.duration);
  const fps = rational(video.avg_frame_rate) ?? rational(video.r_frame_rate);
  const frames = number(video.nb_read_frames);
  const expectedFrames = Math.round(args.duration * args.fps);
  const tolerance = Math.max(1 / args.fps, 0.05);
  const audioDuration = number(audio?.duration);
  // Container and AAC packet padding need not match the last video frame exactly.
  const audioPaddingTolerance = audio?.codec_name === 'aac' ? Math.max(0.05, 2 * 1024 / (number(audio.sample_rate) || 48000)) : tolerance;
  report.stages.metadata.observed = {
    durationSeconds: duration, containerDurationSeconds: number(probe.format?.duration), fps,
    frameCount: frames, width: video.width, height: video.height, codec: video.codec_name,
    audio: audio ? { codec: audio.codec_name, sampleRate: number(audio.sample_rate), channels: audio.channels, startSeconds: number(audio.start_time), durationSeconds: audioDuration, durationDeltaSeconds: duration !== null && audioDuration !== null ? rounded(audioDuration - duration) : null, paddingToleranceSeconds: audioPaddingTolerance } : null
  };
  check('duration', duration, args.duration, duration !== null && Math.abs(duration - args.duration) <= tolerance + 1e-6, `Tolerance: ${rounded(tolerance)} s; prefer video duration over AAC-padded container duration.`);
  check('fps', fps, args.fps, fps !== null && Math.abs(fps - args.fps) <= 0.01, 'Average frame rate tolerance: 0.01 fps.');
  check('width', video.width, args.width, video.width === args.width);
  check('height', video.height, args.height, video.height === args.height);
  check('decodedFrameCount', frames, expectedFrames, frames !== null && Math.abs(frames - expectedFrames) <= 1, 'Decoded with ffprobe -count_frames; tolerance: one frame.');
  check('audioTrack', Boolean(audio), !args['allow-silent'] ? true : 'optional', Boolean(audio) || Boolean(args['allow-silent']));
  if (audio && duration !== null && audioDuration !== null && Math.abs(audioDuration - duration) > audioPaddingTolerance) {
    report.stages.metadata.audioCoverageNote = 'Audio duration differs from video beyond ordinary packet padding. Listen to the opening and ending; this is reported for human judgment.';
  }
  if (duration === null || duration <= 0) throw new Error('Could not determine a positive video duration.');
  report.stages.metadata.status = report.stages.metadata.checks.every(item => item.status === 'passed') ? 'passed' : 'failed';
} catch (error) {
  report.stages.metadata.status = 'failed';
  report.stages.metadata.error = safeErrorText(error.message);
}

function captureEvidence() {
  const actualFps = rational(video.avg_frame_rate) || args.fps;
  const lastFrame = Math.max(0, duration - 1 / actualFps);
  const clamp = time => rounded(Math.max(0, Math.min(lastFrame, time)));
  // Eleven stable checkpoints include the first and last visible frame.
  const stableTimes = [...new Set(Array.from({ length: 11 }, (_, index) => clamp(index * lastFrame / 10)))];
  const transitionCenters = [...new Set(args.at)].sort((a, b) => a - b);
  if (transitionCenters.some(time => time >= duration)) throw new Error('A --at transition center is outside the exported video.');
  const groups = [
    { name: 'stable', points: stableTimes.map(time => ({ time, kind: 'stable' })) },
    { name: 'transitions', points: transitionCenters.flatMap(center => [-0.12, 0, 0.12].map(offset => ({ time: clamp(center + offset), kind: offset < 0 ? 'before' : offset > 0 ? 'after' : 'at', centerSeconds: center, requestedOffsetSeconds: offset }))) }
  ];
  const manifest = { source: path.basename(args.video), caption: args.caption || '', timestampMeaning: 'Requested seek times in seconds. JPEGs and sheets are decoded from the final export; sheet cells are row-major, one-based.', transitionWindowSeconds: 0.12, transitionCentersSeconds: transitionCenters, sheets: [] };
  for (const group of groups) {
    if (!group.points.length) continue;
    fs.mkdirSync(path.join(out, group.name));
    const columns = group.name === 'transitions' ? 3 : 4;
    const rows = Math.ceil(group.points.length / columns);
    const frames = [];
    for (let index = 0; index < group.points.length; index++) {
      const point = group.points[index];
      const file = `${group.name}/frame-${String(index + 1).padStart(3, '0')}.jpg`;
      run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-n', '-ss', String(point.time), '-i', args.video, '-map', '0:v:0', '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '2', path.join(out, file)]);
      if (!fs.existsSync(path.join(out, file))) throw new Error(`No frame produced for ${group.name} checkpoint ${index + 1}.`);
      frames.push({ cell: index + 1, row: Math.floor(index / columns) + 1, column: index % columns + 1, file, requestedSeconds: point.time, kind: point.kind, ...(point.centerSeconds !== undefined ? { transitionCenterSeconds: point.centerSeconds, requestedOffsetSeconds: point.requestedOffsetSeconds } : {}) });
    }
    const sheetFile = `contact-sheet-${group.name}.jpg`;
    run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-n', '-framerate', '1', '-start_number', '1', '-i', path.join(out, group.name, 'frame-%03d.jpg'), '-vf', `tile=${columns}x${rows}:nb_frames=${frames.length}:padding=8:margin=8:color=0x202020`, '-frames:v', '1', '-q:v', '2', path.join(out, sheetFile)]);
    manifest.sheets.push({ file: sheetFile, columns, rows, frames });
  }
  writeJSON('contact-sheet-manifest.json', manifest);
  const lines = ['# Export contact sheets', '', `Source: ${path.basename(args.video)}`, ...(args.caption ? ['', `Caption: ${args.caption}`] : []), '', 'These sheets are evidence to inspect, not an automatic visual pass.', 'Read cells left to right, top to bottom. Times are requested seek positions.', 'Use the JSON manifest for machine-readable timestamps and source frame paths.', ''];
  for (const sheet of manifest.sheets) {
    lines.push(`## ${sheet.file}`, '', `![${sheet.file}](${sheet.file})`, '', '| Cell | Row / column | Seconds | Checkpoint |', '| --- | --- | ---: | --- |');
    for (const frame of sheet.frames) lines.push(`| ${frame.cell} | ${frame.row} / ${frame.column} | ${frame.requestedSeconds.toFixed(3)} | ${frame.kind}${frame.transitionCenterSeconds !== undefined ? ` (${frame.transitionCenterSeconds.toFixed(3)} s transition)` : ''} |`);
    lines.push('');
  }
  if (!transitionCenters.length) lines.push('No transition centers supplied. Re-run into a new output directory with --at from the actual timeline before accepting transitions.', '');
  fs.writeFileSync(path.join(out, 'contact-sheets.md'), lines.join('\n'));
  return { status: 'generated', manifest: 'contact-sheet-manifest.json', index: 'contact-sheets.md', sheets: manifest.sheets.map(sheet => sheet.file), transitionCentersSeconds: transitionCenters, transitionReviewCoverage: transitionCenters.length ? 'checkpoints_supplied' : 'not_supplied', humanVisualAcceptance: 'pending' };
}

function eventsFromLog(log, expression, keys) {
  const result = [];
  for (const match of log.matchAll(expression)) result.push(Object.fromEntries(keys.map((key, index) => [key, number(match[index + 1])])));
  return result;
}

function collectDiagnostics() {
  const freezeLog = run('ffmpeg', ['-hide_banner', '-nostdin', '-i', args.video, '-map', '0:v:0', '-an', '-vf', 'freezedetect=noise=-60dB:duration=0.5', '-f', 'null', '-']).stderr;
  const freeze = {
    thresholdDb: -60, minimumSeconds: 0.5,
    starts: eventsFromLog(freezeLog, /freeze_start:\s*([\d.e+-]+)/g, ['seconds']),
    ends: eventsFromLog(freezeLog, /freeze_end:\s*([\d.e+-]+)/g, ['seconds']),
    durations: eventsFromLog(freezeLog, /freeze_duration:\s*([\d.e+-]+)/g, ['seconds']),
    interpretation: 'Diagnostic only. Static brand end cards can be intentional. Whole-frame changes do not prove that the intended 3D subject or text is animating correctly.'
  };
  let sound = { status: 'not_present', note: 'No audio stream; --allow-silent only waives the required-track check.' };
  if (audio) {
    const audioLog = run('ffmpeg', ['-hide_banner', '-nostdin', '-i', args.video, '-map', '0:a:0', '-vn', '-af', 'silencedetect=noise=-50dB:duration=0.35,loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']).stderr;
    const blocks = [...audioLog.matchAll(/\{\s*"input_i"[\s\S]*?\}/g)];
    const loudness = blocks.length ? JSON.parse(blocks[blocks.length - 1][0]) : null;
    if (!loudness) throw new Error('ffmpeg did not produce a loudness summary.');
    sound = {
      status: 'measured', silenceThresholdDb: -50, minimumSilenceSeconds: 0.35,
      silenceStarts: eventsFromLog(audioLog, /silence_start:\s*([\d.e+-]+)/g, ['seconds']),
      silenceEnds: eventsFromLog(audioLog, /silence_end:\s*([\d.e+-]+)\s*\|\s*silence_duration:\s*([\d.e+-]+)/g, ['seconds', 'durationSeconds']),
      loudness: { integratedLufs: loudness.input_i, truePeakDbtp: loudness.input_tp, loudnessRangeLu: loudness.input_lra, thresholdLufs: loudness.input_thresh },
      interpretation: 'Input measurements only; the export was not normalized or changed. Long silence is reported for human judgment, not automatically rejected. -inf can indicate digital silence. Listen for clipping, clicks, musical pacing and a resolved ending.'
    };
  }
  const diagnostics = { source: path.basename(args.video), freeze, audio: sound, humanInterpretationRequired: true };
  writeJSON('signal-diagnostics.json', diagnostics);
  return { status: 'reported', report: 'signal-diagnostics.json', freezeStartsDetected: freeze.starts.length, audioStatus: sound.status, silenceStartsDetected: sound.silenceStarts?.length ?? null, loudness: sound.loudness ?? null, humanInterpretationRequired: true };
}

if (video && duration > 0) {
  try { report.stages.visualEvidence = captureEvidence(); }
  catch (error) { report.stages.visualEvidence = { status: 'failed', error: safeErrorText(error.message) }; }
  try { report.stages.signalDiagnostics = collectDiagnostics(); }
  catch (error) { report.stages.signalDiagnostics = { status: 'failed', error: safeErrorText(error.message) }; }
} else {
  report.stages.visualEvidence = { status: 'skipped', reason: 'No readable video duration.' };
  report.stages.signalDiagnostics = { status: 'skipped', reason: 'No readable video duration.' };
}
report.automatedPassed = report.stages.metadata.status === 'passed' && report.stages.visualEvidence.status === 'generated' && report.stages.signalDiagnostics.status === 'reported';
report.status = report.automatedPassed ? 'awaiting_human_review' : 'failed';
report.completedAt = new Date().toISOString();
writeJSON('verification.json', report);
console.log(JSON.stringify({ status: report.status, automatedPassed: report.automatedPassed, metadata: report.stages.metadata.status, evidence: report.stages.visualEvidence.status, diagnostics: report.stages.signalDiagnostics.status, humanReview: 'pending', outputDirectory: path.basename(out), report: 'verification.json' }, null, 2));
process.exitCode = report.automatedPassed ? 0 : 1;

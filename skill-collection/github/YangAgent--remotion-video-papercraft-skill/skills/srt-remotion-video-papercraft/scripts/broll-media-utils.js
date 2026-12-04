const {spawnSync} = require('child_process');
const fs = require('fs');
const path = require('path');

function run(command, args, label) {
  const result = spawnSync(command, args, {encoding: 'utf-8'});
  if (result.error) {
    throw new Error(`${label} 无法执行 ${command}: ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new Error(`${label} 失败: ${(result.stderr || result.stdout || '').trim().slice(-2000)}`);
  }
  return result;
}

function probeMedia(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`媒体文件不存在: ${filePath}`);
  }

  const result = run('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration:stream=index,codec_type,codec_name,width,height',
    '-of', 'json',
    filePath,
  ], `探测 ${path.basename(filePath)}`);

  const data = JSON.parse(result.stdout);
  const streams = Array.isArray(data.streams) ? data.streams : [];
  const videoStream = streams.find((stream) => stream.codec_type === 'video');
  const audioStream = streams.find((stream) => stream.codec_type === 'audio');
  const durationSeconds = Number(data.format && data.format.duration);

  return {
    durationMs: Number.isFinite(durationSeconds) ? Math.round(durationSeconds * 1000) : null,
    width: videoStream && Number(videoStream.width),
    height: videoStream && Number(videoStream.height),
    videoCodec: videoStream ? videoStream.codec_name || null : null,
    audioCodec: audioStream ? audioStream.codec_name || null : null,
    hasAudio: Boolean(audioStream),
    hasVideo: Boolean(videoStream),
  };
}

function extractLastFrame(videoPath, outputPath) {
  fs.mkdirSync(path.dirname(outputPath), {recursive: true});
  run('ffmpeg', [
    '-y',
    '-sseof', '-1',
    '-i', videoPath,
    '-map', '0:v:0',
    '-an',
    '-fps_mode', 'vfr',
    '-update', '1',
    outputPath,
  ], `提取 ${path.basename(videoPath)} 尾帧`);
}

function publicAssetPath(projectRoot, relativePath) {
  if (typeof relativePath !== 'string' || relativePath.trim().length === 0) {
    throw new Error('B-roll 资产路径必须为 public/ 下的非空相对路径');
  }
  if (path.isAbsolute(relativePath)) {
    throw new Error(`B-roll 资产路径不得为绝对路径: ${relativePath}`);
  }

  const publicRoot = path.resolve(projectRoot, 'public');
  const resolved = path.resolve(publicRoot, relativePath);
  if (resolved !== publicRoot && !resolved.startsWith(`${publicRoot}${path.sep}`)) {
    throw new Error(`B-roll 资产路径越出 public/: ${relativePath}`);
  }
  return resolved;
}

module.exports = {
  extractLastFrame,
  probeMedia,
  publicAssetPath,
};

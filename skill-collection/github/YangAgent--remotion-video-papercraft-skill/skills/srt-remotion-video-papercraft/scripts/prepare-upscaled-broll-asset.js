#!/usr/bin/env node

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const {extractLastFrame, probeMedia} = require('./broll-media-utils');

function hashFile(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const input = fs.createReadStream(filePath);
    input.on('error', reject);
    input.on('data', (chunk) => hash.update(chunk));
    input.on('end', () => resolve(`sha256:${hash.digest('hex')}`));
  });
}

function atomicCopy(sourcePath, outputPath) {
  fs.mkdirSync(path.dirname(outputPath), {recursive: true});
  if (path.resolve(sourcePath) === path.resolve(outputPath)) {
    return;
  }

  const tempPath = `${outputPath}.tmp-${process.pid}-${Date.now()}`;
  try {
    fs.copyFileSync(sourcePath, tempPath);
    fs.renameSync(tempPath, outputPath);
  } finally {
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
  }
}

async function main() {
  const [projectRootArg, sceneId, actualOutputPathArg] = process.argv.slice(2);
  if (!projectRootArg || !/^scene_\d{3}$/.test(sceneId || '') || !actualOutputPathArg) {
    console.error('用法: node prepare-upscaled-broll-asset.js <projectRoot> <scene_XXX> <actualUpscaledOutputPath>');
    process.exit(1);
  }

  try {
    const projectRoot = path.resolve(projectRootArg);
    const actualOutputPath = path.resolve(actualOutputPathArg);
    const assetDir = path.join(projectRoot, 'public', 'broll', sceneId);
    const sourceVideoPath = path.join(assetDir, 'clip.mp4');
    const outputVideoPath = path.join(assetDir, 'clip-upscaled.mp4');
    const lastFramePath = path.join(assetDir, 'last-frame-upscaled.png');

    if (!fs.existsSync(sourceVideoPath)) {
      throw new Error(`缺少 Gate 3 原始视频: ${sourceVideoPath}`);
    }
    if (!fs.existsSync(actualOutputPath)) {
      throw new Error(`高清化输出不存在: ${actualOutputPath}`);
    }

    const sourceVideo = probeMedia(sourceVideoPath);
    if (!sourceVideo.hasVideo || !sourceVideo.durationMs || sourceVideo.durationMs <= 0) {
      throw new Error(`原始 B-roll 视频不可解码: ${sourceVideoPath}`);
    }

    atomicCopy(actualOutputPath, outputVideoPath);
    const outputVideo = probeMedia(outputVideoPath);
    if (!outputVideo.hasVideo || !outputVideo.durationMs || outputVideo.durationMs <= 0) {
      throw new Error(`高清化 B-roll 视频不可解码: ${outputVideoPath}`);
    }

    extractLastFrame(outputVideoPath, lastFramePath);
    const lastFrame = probeMedia(lastFramePath);
    if (!lastFrame.hasVideo || !lastFrame.width || !lastFrame.height) {
      throw new Error(`高清化尾帧提取失败: ${lastFramePath}`);
    }

    const sourceFingerprint = await hashFile(sourceVideoPath);
    console.log(JSON.stringify({
      success: true,
      sceneId,
      sourceFingerprint,
      assets: {
        sourceVideo: `broll/${sceneId}/clip.mp4`,
        outputVideo: `broll/${sceneId}/clip-upscaled.mp4`,
        lastFrame: `broll/${sceneId}/last-frame-upscaled.png`,
      },
      media: {
        durationMs: outputVideo.durationMs,
        width: outputVideo.width,
        height: outputVideo.height,
        videoCodec: outputVideo.videoCodec,
        audioCodec: outputVideo.audioCodec,
        hasAudio: outputVideo.hasAudio,
      },
    }, null, 2));
  } catch (error) {
    console.error(JSON.stringify({success: false, error: error.message}, null, 2));
    process.exit(1);
  }
}

main();

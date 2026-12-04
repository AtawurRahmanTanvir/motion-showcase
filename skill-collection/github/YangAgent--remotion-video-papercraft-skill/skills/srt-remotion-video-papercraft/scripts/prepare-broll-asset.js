#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const {extractLastFrame, probeMedia} = require('./broll-media-utils');

function main() {
  const [projectRootArg, sceneId] = process.argv.slice(2);
  if (!projectRootArg || !/^scene_\d{3}$/.test(sceneId || '')) {
    console.error('用法: node prepare-broll-asset.js <projectRoot> <scene_XXX>');
    process.exit(1);
  }

  try {
    const projectRoot = path.resolve(projectRootArg);
    const assetDir = path.join(projectRoot, 'public', 'broll', sceneId);
    const sourceImagePath = path.join(assetDir, 'source.png');
    const videoPath = path.join(assetDir, 'clip.mp4');
    const lastFramePath = path.join(assetDir, 'last-frame.png');

    if (!fs.existsSync(sourceImagePath)) {
      throw new Error(`缺少 B-roll 原图: ${sourceImagePath}`);
    }
    const sourceImage = probeMedia(sourceImagePath);
    if (!sourceImage.hasVideo || !sourceImage.width || !sourceImage.height) {
      throw new Error(`B-roll 原图不可解码: ${sourceImagePath}`);
    }

    const video = probeMedia(videoPath);
    if (!video.hasVideo || !video.durationMs || video.durationMs <= 0) {
      throw new Error(`B-roll 视频缺少可用视频轨或时长: ${videoPath}`);
    }

    extractLastFrame(videoPath, lastFramePath);
    const lastFrame = probeMedia(lastFramePath);
    if (!lastFrame.hasVideo || !lastFrame.width || !lastFrame.height) {
      throw new Error(`尾帧提取失败: ${lastFramePath}`);
    }

    console.log(JSON.stringify({
      success: true,
      sceneId,
      assets: {
        sourceImage: `broll/${sceneId}/source.png`,
        video: `broll/${sceneId}/clip.mp4`,
        lastFrame: `broll/${sceneId}/last-frame.png`,
      },
      media: {
        durationMs: video.durationMs,
        width: video.width,
        height: video.height,
        videoCodec: video.videoCodec,
      },
      sourceImage: {
        width: sourceImage.width,
        height: sourceImage.height,
      },
    }, null, 2));
  } catch (error) {
    console.error(JSON.stringify({success: false, error: error.message}, null, 2));
    process.exit(1);
  }
}

main();

#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const {probeMedia, publicAssetPath} = require('./broll-media-utils');
const {
  getBrollManifestScene,
  loadBrollManifest,
  loadStoryboard,
  normalizeRollType,
} = require('./scene-registry-utils');

const DURATION_TOLERANCE_MS = 120;
const ASPECT_TOLERANCE = 0.02;
const TARGET_ASPECT = 16 / 9;

function expectedAssets(sceneId) {
  return {
    sourceImage: `broll/${sceneId}/source.png`,
    video: `broll/${sceneId}/clip.mp4`,
    lastFrame: `broll/${sceneId}/last-frame.png`,
  };
}

function validateBrollAssets(projectRoot, storyboard) {
  const brollScenes = storyboard.scenes.filter((scene) => normalizeRollType(scene) === 'b-roll');
  if (brollScenes.length === 0) {
    return {valid: true, errors: [], warnings: [], sceneCount: 0};
  }

  let manifest;
  try {
    manifest = loadBrollManifest(projectRoot, {required: true});
  } catch (error) {
    return {valid: false, errors: [error.message], warnings: [], sceneCount: brollScenes.length};
  }

  const errors = [];
  const warnings = [];
  brollScenes.forEach((scene) => {
    const record = getBrollManifestScene(manifest, scene.id);
    if (!record) {
      errors.push(`broll-production.json 缺少场景 ${scene.id}`);
      return;
    }
    if (record.status !== 'video-approved') {
      errors.push(`场景 ${scene.id} 尚未通过视频 Gate，当前状态: ${record.status || 'missing'}`);
    }

    const expected = expectedAssets(scene.id);
    const assets = record.assets || {};
    Object.entries(expected).forEach(([key, expectedPath]) => {
      if (assets[key] !== expectedPath) {
        errors.push(`场景 ${scene.id} 的 assets.${key} 应为 ${expectedPath}，实际为 ${assets[key]}`);
      }
    });

    try {
      const sourceImagePath = publicAssetPath(projectRoot, assets.sourceImage);
      const videoPath = publicAssetPath(projectRoot, assets.video);
      const lastFramePath = publicAssetPath(projectRoot, assets.lastFrame);
      const assetPaths = [sourceImagePath, videoPath, lastFramePath];
      assetPaths.forEach((filePath) => {
        if (!fs.existsSync(filePath)) {
          errors.push(`场景 ${scene.id} 缺少资产: ${filePath}`);
        }
      });
      if (!assetPaths.every((filePath) => fs.existsSync(filePath))) {
        return;
      }

      const sourceImage = probeMedia(sourceImagePath);
      const video = probeMedia(videoPath);
      const lastFrame = probeMedia(lastFramePath);
      if (!sourceImage.hasVideo || !sourceImage.width || !sourceImage.height) {
        errors.push(`场景 ${scene.id} 的 source.png 不可用`);
      }
      if (!video.hasVideo || !video.durationMs || video.durationMs <= 0) {
        errors.push(`场景 ${scene.id} 的 clip.mp4 不可用`);
        return;
      }
      if (!lastFrame.hasVideo || !lastFrame.width || !lastFrame.height) {
        errors.push(`场景 ${scene.id} 的 last-frame.png 不可用`);
      }

      const media = record.media || {};
      if (!Number.isFinite(Number(media.durationMs))) {
        errors.push(`场景 ${scene.id} 缺少 media.durationMs`);
      } else if (Math.abs(Number(media.durationMs) - video.durationMs) > DURATION_TOLERANCE_MS) {
        errors.push(`场景 ${scene.id} 的实际视频时长与 manifest 不一致`);
      }
      if (video.width && video.height) {
        const aspect = video.width / video.height;
        if (Math.abs(aspect - TARGET_ASPECT) > ASPECT_TOLERANCE) {
          warnings.push(`场景 ${scene.id} 的视频画幅为 ${video.width}x${video.height}，渲染将使用 cover 兜底`);
        }
      }
      if (sourceImage.width && sourceImage.height) {
        const aspect = sourceImage.width / sourceImage.height;
        if (Math.abs(aspect - TARGET_ASPECT) > ASPECT_TOLERANCE) {
          warnings.push(`场景 ${scene.id} 的原图画幅为 ${sourceImage.width}x${sourceImage.height}，请优先重新生成 16:9 图片`);
        }
      }
    } catch (error) {
      errors.push(`场景 ${scene.id}: ${error.message}`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    sceneCount: brollScenes.length,
  };
}

function main() {
  const [projectRootArg, storyboardPathArg] = process.argv.slice(2);
  if (!projectRootArg || !storyboardPathArg) {
    console.error('用法: node validate-broll-assets.js <projectRoot> <storyboardPath>');
    process.exit(1);
  }

  try {
    const projectRoot = path.resolve(projectRootArg);
    const storyboard = loadStoryboard(path.resolve(storyboardPathArg));
    const result = validateBrollAssets(projectRoot, storyboard);
    if (!result.valid) {
      console.error('❌ B-roll 资产校验失败:');
      result.errors.forEach((error) => console.error(`   - ${error}`));
      process.exit(1);
    }
    if (result.warnings.length > 0) {
      console.warn('⚠️ B-roll 资产告警:');
      result.warnings.forEach((warning) => console.warn(`   - ${warning}`));
    }
    console.log('✅ B-roll 资产校验通过');
    console.log('');
    console.log('__RESULT_JSON__');
    console.log(JSON.stringify({success: true, sceneCount: result.sceneCount, warnings: result.warnings}));
  } catch (error) {
    console.error(`❌ 错误: ${error.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {validateBrollAssets};

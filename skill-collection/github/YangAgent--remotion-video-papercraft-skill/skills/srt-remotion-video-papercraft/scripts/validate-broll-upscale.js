#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const {probeMedia, publicAssetPath} = require('./broll-media-utils');
const {
  expectedUpscaledAssets,
  hashFileSync,
  loadBrollUpscaleManifest,
} = require('./broll-upscale-utils');
const {loadStoryboard, normalizeRollType} = require('./scene-registry-utils');

const DURATION_TOLERANCE_MS = 120;
const VALID_DECISIONS = new Set(['accepted', 'skipped', 'unavailable']);

function validateBrollUpscale(projectRoot, storyboard, manifest = undefined) {
  const brollScenes = storyboard.scenes.filter((scene) => normalizeRollType(scene) === 'b-roll');
  const upscaleManifest = manifest === undefined
    ? loadBrollUpscaleManifest(projectRoot)
    : manifest;

  if (!upscaleManifest) {
    return {valid: true, errors: [], warnings: [], enabled: false, sceneCount: 0};
  }

  const errors = [];
  const warnings = [];
  const decision = upscaleManifest.decision;
  if (!VALID_DECISIONS.has(decision)) {
    errors.push(`broll-upscale.json 的 decision 无效: ${decision}`);
    return {valid: false, errors, warnings, enabled: false, sceneCount: 0};
  }

  if (decision === 'skipped' || decision === 'unavailable') {
    if (upscaleManifest.status !== 'completed') {
      errors.push(`高清化 decision=${decision} 时批次状态必须为 completed`);
    }
    return {valid: errors.length === 0, errors, warnings, enabled: false, sceneCount: 0};
  }

  if (upscaleManifest.status !== 'completed') {
    errors.push(`B-roll 高清化尚未完成，当前批次状态: ${upscaleManifest.status || 'missing'}`);
  }
  const upscaleSkill = upscaleManifest.upscaleSkill;
  if (!upscaleSkill || typeof upscaleSkill.name !== 'string' || !upscaleSkill.name.trim()
    || typeof upscaleSkill.entryPath !== 'string' || !path.isAbsolute(upscaleSkill.entryPath)) {
    errors.push('broll-upscale.json 缺少有效的 upscaleSkill.name 或绝对 entryPath');
  }
  if (!upscaleManifest.scenes || typeof upscaleManifest.scenes !== 'object' || Array.isArray(upscaleManifest.scenes)) {
    errors.push('broll-upscale.json 缺少 scenes 对象');
    return {valid: false, errors, warnings, enabled: true, sceneCount: brollScenes.length};
  }

  brollScenes.forEach((scene) => {
    const record = upscaleManifest.scenes[scene.id];
    if (!record) {
      errors.push(`broll-upscale.json 缺少场景 ${scene.id}`);
      return;
    }
    if (record.renderVariant === 'original') {
      if (record.status === 'running' || record.status === 'pending') {
        errors.push(`场景 ${scene.id} 已选择原视频，但高清化状态仍为 ${record.status}`);
      }
      return;
    }
    if (record.renderVariant !== 'upscaled') {
      errors.push(`场景 ${scene.id} 的 renderVariant 必须为 original 或 upscaled`);
      return;
    }
    if (record.status !== 'completed') {
      errors.push(`场景 ${scene.id} 高清化尚未完成，当前状态: ${record.status || 'missing'}`);
      return;
    }

    const expected = expectedUpscaledAssets(scene.id);
    Object.entries(expected).forEach(([key, expectedPath]) => {
      if (record[key] !== expectedPath) {
        errors.push(`场景 ${scene.id} 的 ${key} 应为 ${expectedPath}，实际为 ${record[key]}`);
      }
    });

    try {
      const sourcePath = publicAssetPath(projectRoot, record.sourceVideo);
      const outputPath = publicAssetPath(projectRoot, record.outputVideo);
      const lastFramePath = publicAssetPath(projectRoot, record.lastFrame);
      for (const filePath of [sourcePath, outputPath, lastFramePath]) {
        if (!fs.existsSync(filePath)) {
          errors.push(`场景 ${scene.id} 缺少高清化资产: ${filePath}`);
        }
      }
      if (![sourcePath, outputPath, lastFramePath].every((filePath) => fs.existsSync(filePath))) {
        return;
      }

      const currentFingerprint = hashFileSync(sourcePath);
      if (record.sourceFingerprint !== currentFingerprint) {
        errors.push(`场景 ${scene.id} 的原始 clip.mp4 已变化，高清化结果已失效`);
      }

      const video = probeMedia(outputPath);
      const lastFrame = probeMedia(lastFramePath);
      if (!video.hasVideo || !video.durationMs || video.durationMs <= 0) {
        errors.push(`场景 ${scene.id} 的 clip-upscaled.mp4 不可用`);
        return;
      }
      if (!lastFrame.hasVideo || !lastFrame.width || !lastFrame.height) {
        errors.push(`场景 ${scene.id} 的 last-frame-upscaled.png 不可用`);
      }

      const media = record.media || {};
      if (!Number.isFinite(Number(media.durationMs))) {
        errors.push(`场景 ${scene.id} 缺少高清化 media.durationMs`);
      } else if (Math.abs(Number(media.durationMs) - video.durationMs) > DURATION_TOLERANCE_MS) {
        errors.push(`场景 ${scene.id} 的高清化实际时长与 manifest 不一致`);
      }
      if (Number(media.width) !== Number(video.width) || Number(media.height) !== Number(video.height)) {
        errors.push(`场景 ${scene.id} 的高清化分辨率与 manifest 不一致`);
      }
    } catch (error) {
      errors.push(`场景 ${scene.id}: ${error.message}`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    enabled: true,
    sceneCount: brollScenes.length,
  };
}

function main() {
  const [projectRootArg, storyboardPathArg] = process.argv.slice(2);
  if (!projectRootArg || !storyboardPathArg) {
    console.error('用法: node validate-broll-upscale.js <projectRoot> <storyboardPath>');
    process.exit(1);
  }

  try {
    const projectRoot = path.resolve(projectRootArg);
    const storyboard = loadStoryboard(path.resolve(storyboardPathArg));
    const result = validateBrollUpscale(projectRoot, storyboard);
    if (!result.valid) {
      console.error('❌ B-roll 高清化校验失败:');
      result.errors.forEach((error) => console.error(`   - ${error}`));
      process.exit(1);
    }
    if (result.warnings.length > 0) {
      console.warn('⚠️ B-roll 高清化告警:');
      result.warnings.forEach((warning) => console.warn(`   - ${warning}`));
    }
    console.log(result.enabled ? '✅ B-roll 高清化校验通过' : '✅ B-roll 高清化未启用，使用原始资产');
    console.log('');
    console.log('__RESULT_JSON__');
    console.log(JSON.stringify({success: true, enabled: result.enabled, sceneCount: result.sceneCount, warnings: result.warnings}));
  } catch (error) {
    console.error(`❌ 错误: ${error.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {validateBrollUpscale};

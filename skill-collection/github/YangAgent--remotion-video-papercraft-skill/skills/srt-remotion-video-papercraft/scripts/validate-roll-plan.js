#!/usr/bin/env node

const path = require('path');

const {
  loadStoryboard,
  normalizeRollType,
  validateStoryboardStructure,
} = require('./scene-registry-utils');

const BROLL_MIN_DURATION_MS = 4000;
const BROLL_MAX_DURATION_MS = 8000;
const BROLL_TARGET_RATIO = 0.15;

function main() {
  const [storyboardPathArg] = process.argv.slice(2);
  if (!storyboardPathArg) {
    console.error('用法: node validate-roll-plan.js <storyboardPath>');
    process.exit(1);
  }

  try {
    const storyboardPath = path.resolve(storyboardPathArg);
    const storyboard = loadStoryboard(storyboardPath);
    const structure = validateStoryboardStructure(storyboard);
    const errors = [...structure.errors];

    storyboard.scenes.forEach((scene) => {
      if (scene.rollType !== 'a-roll' && scene.rollType !== 'b-roll') {
        errors.push(`场景 ${scene.id} 缺少合法 rollType；新流程必须显式使用 a-roll 或 b-roll`);
      }

      if (typeof scene.rollReason !== 'string' || scene.rollReason.trim().length === 0) {
        errors.push(`场景 ${scene.id} 的 rollReason 必须为非空字符串`);
      }

      if (normalizeRollType(scene) === 'b-roll') {
        if (scene.duration < BROLL_MIN_DURATION_MS || scene.duration > BROLL_MAX_DURATION_MS) {
          errors.push(
            `场景 ${scene.id} 的 B-roll 内容时长必须为 4-8 秒，实际为 ${(scene.duration / 1000).toFixed(3)} 秒`,
          );
        }
      }
    });

    if (errors.length > 0) {
      console.error('❌ A/B 分镜校验失败:');
      errors.forEach((error) => console.error(`   - ${error}`));
      process.exit(1);
    }

    const brollScenes = storyboard.scenes.filter((scene) => normalizeRollType(scene) === 'b-roll');
    const brollDuration = brollScenes.reduce((sum, scene) => sum + scene.duration, 0);
    const ratio = storyboard.totalDuration > 0 ? brollDuration / storyboard.totalDuration : 0;

    console.log('✅ A/B 分镜校验通过');
    console.log(`   - storyboard: ${storyboardPath}`);
    console.log(`   - B-roll scenes: ${brollScenes.length}`);
    console.log(`   - B-roll duration: ${(brollDuration / 1000).toFixed(3)}s`);
    console.log(`   - B-roll ratio: ${(ratio * 100).toFixed(2)}% (建议目标约 ${BROLL_TARGET_RATIO * 100}%，仅供展示)`);
    console.log('');
    console.log('__RESULT_JSON__');
    console.log(JSON.stringify({
      success: true,
      storyboardPath,
      brollSceneIds: brollScenes.map((scene) => scene.id),
      brollDuration,
      brollRatio: ratio,
      targetRatio: BROLL_TARGET_RATIO,
    }));
  } catch (error) {
    console.error(`❌ 错误: ${error.message}`);
    process.exit(1);
  }
}

main();

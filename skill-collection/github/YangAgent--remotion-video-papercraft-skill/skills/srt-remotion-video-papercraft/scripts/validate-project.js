#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const {
  buildGeneratedScenesSource,
  getActiveVideoProfile,
  loadBrollManifest,
  loadStoryboard,
  loadVideoSettings,
  normalizeRollType,
  validateSceneComponentExports,
  validateSceneFilesAgainstStoryboard,
  validateSceneTimingAgainstStoryboard,
  validateStoryboardStructure,
} = require('./scene-registry-utils');
const {loadBrollUpscaleManifest} = require('./broll-upscale-utils');
const {validateBrollAssets} = require('./validate-broll-assets');
const {validateBrollUpscale} = require('./validate-broll-upscale');

function validateRoot(rootPath) {
  const errors = [];
  if (!fs.existsSync(rootPath)) {
    errors.push(`缺少 Root.tsx: ${rootPath}`);
    return { valid: false, errors };
  }

  const content = fs.readFileSync(rootPath, 'utf-8');
  if (!content.includes('import { totalDurationInFrames } from "./compositions/generated-scenes";')) {
    errors.push('Root.tsx 未从 generated-scenes.ts 导入 totalDurationInFrames');
  }
  if (!content.includes('durationInFrames={totalDurationInFrames}')) {
    errors.push('Root.tsx 未使用 totalDurationInFrames 作为 Composition.durationInFrames');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function validateMain(mainPath, {hasBroll = false} = {}) {
  const errors = [];
  if (!fs.existsSync(mainPath)) {
    errors.push(`缺少 Main.tsx: ${mainPath}`);
    return { valid: false, errors };
  }

  const content = fs.readFileSync(mainPath, 'utf-8');
  if (!/import\s*\{[\s\S]*?\bgeneratedScenes\b[\s\S]*?\}\s*from\s*["']\.\/generated-scenes["']/.test(content)) {
    errors.push('Main.tsx 未导入 generatedScenes');
  }
  if (!content.includes('generatedScenes.map((scene, index) =>')) {
    errors.push('Main.tsx 未使用 generatedScenes 渲染场景序列');
  }
  if (!content.includes('<Component segments={scene.segments} />')) {
    errors.push('Main.tsx 未通过 <Component segments={scene.segments} /> 向场景组件传递分段数据');
  }
  if (hasBroll && !content.includes('BrollScene')) {
    errors.push('Main.tsx 未挂载统一 BrollScene 渲染器');
  }
  if (hasBroll && !content.includes('scene.rollType === "a-roll"')) {
    errors.push('Main.tsx 未按 rollType 分支渲染 A-roll / B-roll');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function validateBrollRenderer(rendererPath, {hasBroll = false} = {}) {
  const errors = [];
  if (!hasBroll) {
    return {valid: true, errors};
  }
  if (!fs.existsSync(rendererPath)) {
    errors.push(`缺少 BrollScene.tsx: ${rendererPath}`);
    return {valid: false, errors};
  }

  const content = fs.readFileSync(rendererPath, 'utf-8');
  const offthreadVideo = content.match(/<OffthreadVideo\b[\s\S]*?\/>/);
  if (!offthreadVideo) {
    errors.push('BrollScene.tsx 未使用 OffthreadVideo 渲染 B-roll');
  } else if (!/\bmuted\s*=\s*\{true\}|\bmuted\b(?!\s*=)/.test(offthreadVideo[0])) {
    errors.push('BrollScene.tsx 必须为 OffthreadVideo 启用 muted，最终合并时禁止 B-roll 自带音轨');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function validateRegistry(registryPath, storyboard, videoSettings, brollManifest, brollUpscaleManifest) {
  const errors = [];
  if (!fs.existsSync(registryPath)) {
    errors.push(`缺少 generated-scenes.ts: ${registryPath}`);
    return { valid: false, errors };
  }

  try {
    const actual = fs.readFileSync(registryPath, 'utf-8').trim();
    const expected = buildGeneratedScenesSource(storyboard, {
      videoSettings,
      brollManifest,
      brollUpscaleManifest,
    }).trim();
    if (actual !== expected) {
      errors.push('generated-scenes.ts 与 storyboard.json / A-roll 场景 / B-roll manifest 不一致');
    }
  } catch (error) {
    errors.push(`generated-scenes.ts 无法重建: ${error.message}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

function validateSceneVisualConstraints(projectRoot, storyboard) {
  const errors = [];
  const forbidden3dPatterns = [
    {label: 'perspective()', pattern: /\bperspective\s*\(/},
    {label: 'perspective style property', pattern: /\bperspective\s*:/},
    {label: 'rotateX()', pattern: /\brotateX\s*\(/},
    {label: 'rotateY()', pattern: /\brotateY\s*\(/},
    {label: 'translateZ()', pattern: /\btranslateZ\s*\(/},
    {label: 'matrix3d()', pattern: /\bmatrix3d\s*\(/},
    {label: 'transform-style: preserve-3d', pattern: /transformStyle\s*:\s*['"]preserve-3d['"]|transform-style\s*:\s*preserve-3d/},
  ];

  storyboard.scenes
    .filter((scene) => normalizeRollType(scene) === 'a-roll')
    .forEach((scene) => {
    const suffix = String(scene.id).match(/(\d+)$/)?.[1];
    if (!suffix) {
      return;
    }

    const scenePath = path.join(projectRoot, 'src', 'scenes', `Scene${suffix.padStart(3, '0')}.tsx`);
    if (!fs.existsSync(scenePath)) {
      return;
    }

    const content = fs.readFileSync(scenePath, 'utf-8');
    forbidden3dPatterns.forEach(({label, pattern}) => {
      if (pattern.test(content)) {
        errors.push(`${path.basename(scenePath)} 使用了禁止的 CSS 3D 变换 ${label}；Creator 场景必须保持 2.5D 镜头正面运动`);
      }
    });
    });

  return {
    valid: errors.length === 0,
    errors,
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('用法: node validate-project.js <projectRoot> <storyboardPath>');
    process.exit(1);
  }

  const [projectRoot, storyboardPath] = args;
  const rootPath = path.join(projectRoot, 'src', 'Root.tsx');
  const mainPath = path.join(projectRoot, 'src', 'compositions', 'Main.tsx');
  const brollRendererPath = path.join(projectRoot, 'src', 'components', 'BrollScene.tsx');
  const registryPath = path.join(projectRoot, 'src', 'compositions', 'generated-scenes.ts');

  try {
    const storyboard = loadStoryboard(storyboardPath);
    const videoSettings = loadVideoSettings(projectRoot);
    const activeProfile = getActiveVideoProfile(videoSettings);
    const hasBroll = storyboard.scenes.some((scene) => normalizeRollType(scene) === 'b-roll');
    let brollManifest = null;
    try {
      brollManifest = loadBrollManifest(projectRoot, {required: hasBroll});
    } catch {
      // validateBrollAssets reports the actionable manifest error below.
    }
    let brollUpscaleManifest = null;
    try {
      brollUpscaleManifest = loadBrollUpscaleManifest(projectRoot);
    } catch {
      // validateBrollUpscale reports the actionable manifest error below.
    }
    const validations = [
      validateStoryboardStructure(storyboard),
      validateSceneFilesAgainstStoryboard(projectRoot, storyboard),
      validateSceneComponentExports(projectRoot, storyboard),
      validateSceneTimingAgainstStoryboard(projectRoot, storyboard),
      validateSceneVisualConstraints(projectRoot, storyboard),
      validateBrollAssets(projectRoot, storyboard),
      validateBrollUpscale(projectRoot, storyboard),
      validateRegistry(registryPath, storyboard, videoSettings, brollManifest, brollUpscaleManifest),
      validateRoot(rootPath),
      validateMain(mainPath, {hasBroll}),
      validateBrollRenderer(brollRendererPath, {hasBroll}),
    ];

    const errors = validations.flatMap((result) => result.errors);
    const warnings = validations.flatMap((result) => result.warnings || []);
    if (errors.length > 0) {
      console.error('❌ 项目校验失败:');
      errors.forEach((error) => console.error(`   - ${error}`));
      process.exit(1);
    }

    if (warnings.length > 0) {
      console.warn('⚠️ 项目校验告警:');
      warnings.forEach((warning) => console.warn(`   - ${warning}`));
    }

    console.log('✅ 项目校验通过');
    console.log(`   - projectRoot: ${projectRoot}`);
    console.log(`   - storyboard: ${storyboardPath}`);
    console.log(`   - sceneCount: ${storyboard.sceneCount}`);
    console.log(`   - videoProfile: ${activeProfile.width}x${activeProfile.height} / ${activeProfile.fps}fps (${activeProfile.name})`);
    console.log('');
    console.log('__RESULT_JSON__');
    console.log(JSON.stringify({
      success: true,
      projectRoot,
      storyboardPath,
      sceneCount: storyboard.sceneCount,
      videoProfile: activeProfile,
    }));
  } catch (error) {
    console.error(`❌ 错误: ${error.message}`);
    process.exit(1);
  }
}

main();

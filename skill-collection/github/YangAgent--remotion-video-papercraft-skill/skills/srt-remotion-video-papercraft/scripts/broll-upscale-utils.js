const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const BROLL_UPSCALE_MANIFEST_FILENAME = 'broll-upscale.json';

function loadBrollUpscaleManifest(projectRoot, {required = false} = {}) {
  const manifestPath = path.join(projectRoot, BROLL_UPSCALE_MANIFEST_FILENAME);
  if (!fs.existsSync(manifestPath)) {
    if (required) {
      throw new Error(`缺少 ${BROLL_UPSCALE_MANIFEST_FILENAME}: ${manifestPath}`);
    }
    return null;
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    throw new Error(`${BROLL_UPSCALE_MANIFEST_FILENAME} 根结构无效: ${manifestPath}`);
  }
  return manifest;
}

function expectedUpscaledAssets(sceneId) {
  return {
    sourceVideo: `broll/${sceneId}/clip.mp4`,
    outputVideo: `broll/${sceneId}/clip-upscaled.mp4`,
    lastFrame: `broll/${sceneId}/last-frame-upscaled.png`,
  };
}

function hashFileSync(filePath) {
  const hash = crypto.createHash('sha256');
  const fileDescriptor = fs.openSync(filePath, 'r');
  const buffer = Buffer.allocUnsafe(1024 * 1024);
  try {
    let bytesRead;
    do {
      bytesRead = fs.readSync(fileDescriptor, buffer, 0, buffer.length, null);
      if (bytesRead > 0) {
        hash.update(buffer.subarray(0, bytesRead));
      }
    } while (bytesRead > 0);
  } finally {
    fs.closeSync(fileDescriptor);
  }
  return `sha256:${hash.digest('hex')}`;
}

function resolveBrollRenderAsset(originalRecord, upscaleManifest, sceneId) {
  if (!originalRecord) {
    throw new Error(`broll-production.json 缺少场景 ${sceneId}`);
  }

  const originalAssets = originalRecord.assets || {};
  const originalMedia = originalRecord.media || {};
  const original = {
    videoSrc: originalAssets.video,
    sourceImageSrc: originalAssets.sourceImage,
    lastFrameSrc: originalAssets.lastFrame,
    mediaDurationMs: Number(originalMedia.durationMs),
  };

  if (!upscaleManifest || upscaleManifest.decision === 'skipped' || upscaleManifest.decision === 'unavailable') {
    return original;
  }
  if (upscaleManifest.decision !== 'accepted') {
    throw new Error(`broll-upscale.json 的 decision 无效: ${upscaleManifest.decision}`);
  }
  if (upscaleManifest.status !== 'completed') {
    throw new Error(`B-roll 高清化尚未完成，当前批次状态: ${upscaleManifest.status || 'missing'}`);
  }

  const record = upscaleManifest.scenes && upscaleManifest.scenes[sceneId];
  if (!record) {
    throw new Error(`broll-upscale.json 缺少场景 ${sceneId}`);
  }
  if (record.renderVariant === 'original') {
    return original;
  }
  if (record.renderVariant !== 'upscaled') {
    throw new Error(`场景 ${sceneId} 缺少合法 renderVariant`);
  }
  if (record.status !== 'completed') {
    throw new Error(`场景 ${sceneId} 高清化尚未完成，当前状态: ${record.status || 'missing'}`);
  }

  return {
    videoSrc: record.outputVideo,
    sourceImageSrc: originalAssets.sourceImage,
    lastFrameSrc: record.lastFrame,
    mediaDurationMs: Number(record.media && record.media.durationMs),
  };
}

module.exports = {
  BROLL_UPSCALE_MANIFEST_FILENAME,
  expectedUpscaledAssets,
  hashFileSync,
  loadBrollUpscaleManifest,
  resolveBrollRenderAsset,
};

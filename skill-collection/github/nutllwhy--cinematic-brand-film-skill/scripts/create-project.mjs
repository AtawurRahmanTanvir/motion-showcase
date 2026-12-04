#!/usr/bin/env node
import { cp, lstat, mkdir, readFile, readdir, copyFile, writeFile } from 'node:fs/promises';
import { dirname, resolve, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateConfig } from '../assets/starter/scripts/config.mjs';

const template = resolve(dirname(fileURLToPath(import.meta.url)), '../assets/starter');
const help = `Create a local 15-second, 1920x1080 brand-film project.
Usage: node scripts/create-project.mjs <output-dir> [options]
  --config <file.json>  Partial configuration merged over starter defaults
  --brand <text>        Brand name
  --tagline <text>      Persistent editorial tagline
  --end-question <text> Final brand-card sentence
  --logo <file>         Optional local PNG/JPEG/WebP/SVG, copied unchanged
  --sans-font <file>    Optional local WOFF/WOFF2/TTF/OTF font
  --serif-font <file>   Optional local WOFF/WOFF2/TTF/OTF font
  --accent <#hex>       Material and typography accent
  --climax <#hex>       Dark fourth-shot background

Config supports brand, tagline, endQuestion, signature, accent, climax,
logo, sansFont, serifFont, and four shots [{eyebrow,line1,line2}].
CLI overrides config. Paths in config are relative to its JSON file;
paths on the CLI are relative to the current working directory.
No network or npm process is started. Existing nonempty directories are refused.`;

async function main() {
  const args = process.argv.slice(2);
  if (!args.length || args.includes('--help') || args.includes('-h')) { console.log(help); return; }
  const outputArg = args.shift();
  if (outputArg.startsWith('--')) throw new Error('The first argument must be an output directory.');
  const options = new Map();
  const optionKeys = new Map([['--brand', 'brand'], ['--tagline', 'tagline'], ['--end-question', 'endQuestion'], ['--logo', 'logo'], ['--sans-font', 'sansFont'], ['--serif-font', 'serifFont'], ['--accent', 'accent'], ['--climax', 'climax']]);
  while (args.length) {
    const key = args.shift();
    if (key !== '--config' && !optionKeys.has(key)) throw new Error(`Unknown option: ${key}`);
    if (options.has(key)) throw new Error(`Duplicate option: ${key}`);
    if (!args.length || args[0].startsWith('--')) throw new Error(`Missing value for ${key}`);
    options.set(key, args.shift());
  }
  let config = JSON.parse(await readFile(join(template, 'brand.config.json'), 'utf8'));
  const configPath = options.has('--config') ? resolve(options.get('--config')) : null;
  const assetOrigins = {};
  if (configPath) {
    const overrides = JSON.parse(await readFile(configPath, 'utf8'));
    if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) throw new Error('--config must contain a JSON object.');
    config = { ...config, ...overrides };
    for (const key of ['logo', 'sansFont', 'serifFont']) if (overrides[key]) assetOrigins[key] = resolve(dirname(configPath), overrides[key]);
  }
  for (const [option, key] of optionKeys) {
    if (!options.has(option)) continue;
    config[key] = options.get(option);
    if (['logo', 'sansFont', 'serifFont'].includes(key)) assetOrigins[key] = resolve(config[key]);
  }
  config = validateConfig(config);
  const copies = [];
  for (const key of ['logo', 'sansFont', 'serifFont']) {
    if (!config[key]) continue;
    const source = assetOrigins[key] || resolve(config[key]);
    const extension = extname(source).toLowerCase();
    const allowed = key === 'logo' ? ['.png', '.jpg', '.jpeg', '.webp', '.svg'] : ['.woff', '.woff2', '.ttf', '.otf'];
    if (!allowed.includes(extension)) throw new Error(`Unsupported ${key} extension: ${extension || '(none)'}`);
    if (!(await lstat(source)).isFile()) throw new Error(`${key} is not a regular local file: ${source}`);
    const target = `assets/${key === 'logo' ? 'brand-logo' : key === 'sansFont' ? 'custom-sans' : 'custom-serif'}${extension}`;
    copies.push({ source, target });
    config[key] = target;
  }
  const output = resolve(outputArg);
  try {
    const info = await lstat(output);
    if (!info.isDirectory() || info.isSymbolicLink()) throw new Error(`Output must be a normal directory, not a file or symlink: ${output}`);
    if ((await readdir(output)).length) throw new Error(`Refusing to overwrite nonempty output directory: ${output}`);
  } catch (error) { if (error.code !== 'ENOENT') throw error; }
  await mkdir(output, { recursive: true });
  // No third-party bundles or user assets live in the distributed starter.
  // Dependencies and the score are produced by the explicit setup command.
  await cp(template, output, { recursive: true, errorOnExist: true, force: false });
  for (const { source, target } of copies) await copyFile(source, join(output, target));
  await writeFile(join(output, 'brand.config.json'), JSON.stringify(config, null, 2) + '\n');
  console.log(`Created ${output}\nNext: cd into this directory, run npm install, then npm run setup.\nReview BRIEF.md, STORYBOARD.md, and frame.md before adapting or rendering.`);
}
main().catch(error => { console.error(`create-project: ${error.message}`); process.exitCode = 1; });

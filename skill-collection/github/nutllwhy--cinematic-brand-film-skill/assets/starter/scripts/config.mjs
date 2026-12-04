/** Shared configuration validation. Text is never inserted into HTML source. */
export function validateConfig(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Config must be a JSON object.');
  const config = { ...input };
  const allowed = new Set(['brand', 'tagline', 'endQuestion', 'signature', 'accent', 'climax', 'logo', 'sansFont', 'serifFont', 'shots']);
  for (const key of Object.keys(config)) if (!allowed.has(key)) throw new Error(`Unknown config key: ${key}`);
  for (const key of ['brand', 'tagline', 'endQuestion', 'signature']) {
    if (typeof config[key] !== 'string' || !config[key].trim() || config[key].length > 300) throw new Error(`${key} must be a nonempty string of at most 300 characters.`);
  }
  for (const key of ['accent', 'climax']) {
    if (typeof config[key] !== 'string' || !/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(config[key])) throw new Error(`${key} must be #RGB or #RRGGBB.`);
    if (config[key].length === 4) config[key] = '#' + [...config[key].slice(1)].map(x => x + x).join('');
  }
  for (const key of ['logo', 'sansFont', 'serifFont']) {
    if (config[key] !== null && (typeof config[key] !== 'string' || !config[key].trim())) throw new Error(`${key} must be a local file path or null.`);
  }
  if (!Array.isArray(config.shots) || config.shots.length !== 4) throw new Error('shots must contain exactly four entries for this fixed 15-second starter.');
  config.shots = config.shots.map((shot, index) => {
    if (!shot || typeof shot !== 'object' || Array.isArray(shot)) throw new Error(`shots[${index}] must be an object.`);
    for (const key of Object.keys(shot)) if (!['eyebrow', 'line1', 'line2'].includes(key)) throw new Error(`Unknown shots[${index}] key: ${key}`);
    for (const key of ['eyebrow', 'line1', 'line2']) if (typeof shot[key] !== 'string' || shot[key].length > 160) throw new Error(`shots[${index}].${key} must be a string of at most 160 characters.`);
    if (!shot.line2.trim()) throw new Error(`shots[${index}].line2 must not be empty.`);
    return { ...shot };
  });
  return config;
}

import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const sourcePath = path.join(rootDir, 'zoom_meeting_overlay_v2.html');
const configPath = path.join(rootDir, 'landing-public-assets.json');
const outputDir = path.join(rootDir, 'dist');
const outputPath = path.join(outputDir, 'landing-overlay-demo.html');
const manifestPath = path.join(outputDir, 'landing-demo-manifest.json');
const publicOutputDir = path.join(outputDir, 'public');
const runtimeManifestPath = path.join(rootDir, 'landing-public-assets.js');
const optimizedLogoDir = path.join(rootDir, 'assets', 'landing-logos');
const thumbnailDir = path.join(rootDir, 'assets', 'logo-thumbnails');
const expectedSourceHash = '88bbaa18621d9c7ec2ed352b3089f7d67f0b63c414b00d63572f199479ed8b29';

const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const source = await readFile(sourcePath, 'utf8');
const sourceHash = sha256(source);
const publicConfig = JSON.parse(await readFile(configPath, 'utf8'));

if (sourceHash !== expectedSourceHash) {
  throw new Error(`Protected source hash mismatch: expected ${expectedSourceHash}, received ${sourceHash}`);
}
if (!Array.isArray(publicConfig.logos) || publicConfig.logos.length !== 12) {
  throw new Error('landing-public-assets.json must contain exactly 12 approved logos.');
}

const unique = (values) => new Set(values).size === values.length;
for (const key of ['source', 'publicPath', 'thumbnailPath']) {
  if (!unique(publicConfig.logos.map((logo) => logo[key]))) {
    throw new Error(`Duplicate logo ${key} in landing-public-assets.json.`);
  }
}

const run = (command, args) => {
  const result = spawnSync(command, args, { cwd: rootDir, encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`${command} failed: ${(result.stderr || result.stdout || 'unknown error').trim()}`);
  }
};

await rm(optimizedLogoDir, { recursive: true, force: true });
await rm(thumbnailDir, { recursive: true, force: true });
await mkdir(optimizedLogoDir, { recursive: true });
await mkdir(thumbnailDir, { recursive: true });

for (const logo of publicConfig.logos) {
  const inputPath = path.join(rootDir, logo.source);
  const publicPath = path.join(rootDir, logo.publicPath);
  const thumbnailPath = path.join(rootDir, logo.thumbnailPath);
  await readFile(inputPath);
  await mkdir(path.dirname(publicPath), { recursive: true });
  await mkdir(path.dirname(thumbnailPath), { recursive: true });

  if (path.extname(logo.source).toLowerCase() === '.gif') {
    run('gif2webp', ['-quiet', '-q', '70', '-m', '4', '-mixed', logo.source, '-o', logo.publicPath]);
  } else {
    run('magick', [`${logo.source}[0]`, '-resize', '768x768>', '-strip', '-quality', '82', logo.publicPath]);
  }
  run('magick', [
    `${logo.source}[0]`,
    '-thumbnail', '256x128',
    '-background', 'none',
    '-gravity', 'center',
    '-extent', '256x128',
    '-strip',
    '-quality', '68',
    logo.thumbnailPath
  ]);
}

const browserManifest = {
  version: publicConfig.version,
  logos: publicConfig.logos.map(({ name, publicPath, thumbnailPath }) => ({ name, publicPath, thumbnailPath }))
};
const runtimeManifest = `window.LANDING_PUBLIC_ASSETS = Object.freeze({\n  version: ${JSON.stringify(browserManifest.version)},\n  logos: Object.freeze(${JSON.stringify(browserManifest.logos, null, 2)}.map(Object.freeze))\n});\n`;
await writeFile(runtimeManifestPath, runtimeManifest, 'utf8');

let generated = source;
generated = generated.replace('<head>', '<head>\n  <base href="../">');

const bundledLogos = `const BUNDLED_LOGOS = ${JSON.stringify(publicConfig.logos.map((logo) => ({
  name: logo.name,
  path: logo.publicPath,
  thumbnail: logo.thumbnailPath
})), null, 2)};`;
generated = generated.replace(/const BUNDLED_LOGOS = \[[\s\S]*?\n\];/, bundledLogos);
generated = generated.replace(
  "    const img = document.createElement('img');",
  "    const img = document.createElement('img');\n    img.loading = 'lazy';\n    img.decoding = 'async';"
);
generated = generated.replace('      src: item.path', '      src: item.thumbnail || item.path');
generated = generated.replace(
  /  async function listBrandLogosFromHttp\(\) \{[\s\S]*?\n  \}\n\n  async function appendHttpBrandLogoItems/,
  "  async function listBrandLogosFromHttp() {\n    return [];\n  }\n\n  async function appendHttpBrandLogoItems"
);

for (const logo of publicConfig.logos) {
  const sourceBase = path.basename(logo.source);
  generated = generated.replaceAll(`logo: '${sourceBase}'`, `logo: '${logo.publicPath}'`);
  generated = generated.replaceAll(`logo: '${logo.source}'`, `logo: '${logo.publicPath}'`);
}

const scriptOpen = '\n<script>\n';
const scriptClose = '\n</script>\n</body>';
const scriptIndex = generated.lastIndexOf(scriptOpen);
const closeIndex = generated.lastIndexOf(scriptClose);

if (scriptIndex < 0 || closeIndex < scriptIndex) {
  throw new Error('Could not identify the protected overlay application script boundaries.');
}

generated = generated.slice(0, scriptIndex)
  + '\n<script src="landing-demo-bootstrap.js"></script>\n<script>\nif (window.__LANDING_DEMO_READY__) {\n'
  + generated.slice(scriptIndex + scriptOpen.length, closeIndex)
  + '\n}\n</script>\n</body>'
  + generated.slice(closeIndex + scriptClose.length);

const generatedHash = sha256(generated);
const manifest = {
  generatedAt: new Date().toISOString(),
  source: 'zoom_meeting_overlay_v2.html',
  sourceSha256: sourceHash,
  output: 'dist/landing-overlay-demo.html',
  outputSha256: generatedHash,
  publicAssetConfig: 'landing-public-assets.json',
  publicAssetConfigSha256: sha256(await readFile(configPath)),
  protectedSourceModified: false
};

await mkdir(outputDir, { recursive: true });
await writeFile(outputPath, generated, 'utf8');
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

await rm(publicOutputDir, { recursive: true, force: true });
await mkdir(publicOutputDir, { recursive: true });
const publicFiles = [
  ...publicConfig.entrypoints,
  ...publicConfig.logos.flatMap((logo) => [logo.publicPath, logo.thumbnailPath])
];
for (const relativePath of publicFiles) {
  const from = path.join(rootDir, relativePath);
  const to = path.join(publicOutputDir, relativePath);
  await mkdir(path.dirname(to), { recursive: true });
  await copyFile(from, to);
}

const fileRecords = [];
for (const relativePath of publicFiles) {
  const content = await readFile(path.join(publicOutputDir, relativePath));
  fileRecords.push({ path: relativePath, bytes: content.byteLength, sha256: sha256(content) });
}
const thumbnailBytes = fileRecords
  .filter((file) => file.path.startsWith('assets/logo-thumbnails/'))
  .reduce((sum, file) => sum + file.bytes, 0);
const logoFiles = fileRecords.filter((file) => file.path.startsWith('assets/landing-logos/'));
const largestLogoBytes = Math.max(...logoFiles.map((file) => file.bytes));
const initialCorePaths = new Set([
  'index.html',
  'landing.css',
  'landing-3d.js',
  'landing-demo-bootstrap.js',
  'landing-public-assets.js',
  'dist/landing-overlay-demo.html'
]);
const initialLocalWorstCaseBytes = fileRecords
  .filter((file) => initialCorePaths.has(file.path))
  .reduce((sum, file) => sum + file.bytes, 0) + largestLogoBytes;
const artifactBytes = fileRecords.reduce((sum, file) => sum + file.bytes, 0);
const publicArtifactManifest = {
  generatedAt: new Date().toISOString(),
  sourceManifest: 'landing-public-assets.json',
  files: fileRecords,
  budgets: {
    initialLocalWorstCaseBytes,
    initialTransferBudgetBytes: publicConfig.initialTransferBudgetBytes,
    thumbnailBytes,
    thumbnailBudgetBytes: publicConfig.thumbnailBudgetBytes,
    artifactBytes
  }
};
await writeFile(
  path.join(publicOutputDir, 'asset-manifest.json'),
  `${JSON.stringify(publicArtifactManifest, null, 2)}\n`,
  'utf8'
);

console.log(`Generated ${path.relative(rootDir, outputPath)} from protected source ${sourceHash.slice(0, 12)}…`);
console.log(`Built ${fileRecords.length} allowlisted files in ${path.relative(rootDir, publicOutputDir)} (${artifactBytes} bytes).`);

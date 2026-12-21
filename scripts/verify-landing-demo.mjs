import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, '..');
const expectedHashes = new Map([
  ['zoom_meeting_overlay_v2.html', '88bbaa18621d9c7ec2ed352b3089f7d67f0b63c414b00d63572f199479ed8b29'],
  ['zoom_meeting_overlay (1).html', '06685f8bb88c6908252d6f6884fd2527a46f9c3b1bcda7fdb3dda9374ffec1e6']
]);
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const failures = [];
const pass = (message) => console.log(`PASS ${message}`);
const fail = (message) => failures.push(message);

for (const [relativePath, expectedHash] of expectedHashes) {
  const content = await readFile(path.join(rootDir, relativePath));
  const actualHash = sha256(content);
  if (actualHash === expectedHash) pass(`${relativePath} protected hash`);
  else fail(`${relativePath} hash mismatch: ${actualHash}`);
}

const generatedPath = path.join(rootDir, 'dist/landing-overlay-demo.html');
const generated = await readFile(generatedPath, 'utf8');
const index = await readFile(path.join(rootDir, 'index.html'), 'utf8');
const landingSource = await readFile(path.join(rootDir, 'landing-3d.js'), 'utf8');
const landingStyles = await readFile(path.join(rootDir, 'landing.css'), 'utf8');
const publicConfig = JSON.parse(await readFile(path.join(rootDir, 'landing-public-assets.json'), 'utf8'));
const publicArtifactDir = path.join(rootDir, 'dist', 'public');
const publicArtifactManifest = JSON.parse(await readFile(path.join(publicArtifactDir, 'asset-manifest.json'), 'utf8'));

if (generated.includes('landing-demo-bootstrap.js')) pass('generated runtime loads the pre-boot adapter');
else fail('generated runtime is missing the pre-boot adapter');

if (generated.includes('if (window.__LANDING_DEMO_READY__)')) pass('generated runtime fails closed');
else fail('generated runtime does not guard protected application startup');

if (!generated.includes('CUM_BUCKET')) pass('generated runtime excludes forbidden public logo content');
else fail('generated runtime contains forbidden public logo content');

if (index.includes('data-overlay-src="dist/landing-overlay-demo.html"')) pass('landing iframe uses generated runtime');
else fail('landing iframe is not pointing at the generated runtime');

if (index.indexOf('landing-public-assets.js') < index.indexOf('landing-3d.js')) pass('public asset manifest loads before landing runtime');
else fail('public asset manifest does not load before landing runtime');

if (/\.landing-css3d\{[^}]*pointer-events:auto[^}]*\}/.test(landingStyles)) pass('CSS3D overlay surface accepts real pointer input');
else fail('CSS3D overlay surface blocks real pointer input');

const soundCloudSetUrls = landingSource.match(/https:\/\/soundcloud\.com\/djkarenfromfinance\/[a-z0-9-]+/g) || [];
if (new Set(soundCloudSetUrls).size === 5) pass('landing uses five public SoundCloud uploads');
else fail(`landing SoundCloud allowlist contains ${new Set(soundCloudSetUrls).size} unique uploads instead of 5`);

if (landingSource.includes("const LANDING_SOUNDCLOUD_PROFILE_URL = 'https://soundcloud.com/djkarenfromfinance';")
  && landingSource.includes("const LANDING_SOUNDCLOUD_WIDGET_API_URL = 'https://w.soundcloud.com/player/api.js';")) {
  pass('landing SoundCloud profile and official widget API are explicit');
} else {
  fail('landing SoundCloud profile or Widget API is missing');
}

if (!landingSource.includes('Quarterly Financial Reconciliation (Extended Dancefloor Mix)')
  && landingSource.includes("source: 'python-history-demo'")) {
  pass('fake tracks are replaced while Python history-bridge semantics remain');
} else {
  fail('fake Now Playing track data remains active');
}

if (landingSource.includes("demoField.value = 'Demo feed connected';")
  && landingSource.includes("demoFieldLabel.textContent = 'Python history bridge';")) {
  pass('Data URL remains a masked Python DJ-history bridge');
} else {
  fail('Data URL no longer communicates the Python DJ-history bridge');
}

if (generated.includes('function updateTitleMarquee(el)') && generated.includes("_startMarquee(el, Math.ceil(overflow))")) {
  pass('generated runtime retains the real overflow marquee');
} else {
  fail('generated runtime is missing the real overflow marquee');
}

const configureMatch = landingSource.match(/function configureLandingOverlayFrame\(frame\) \{[\s\S]*?\n\}/);
if (configureMatch && !configureMatch[0].includes('localStorage.removeItem')) pass('landing bootstrap never deletes real storage');
else fail('configureLandingOverlayFrame still removes real storage');

for (const relativePath of publicConfig.logos.map((logo) => logo.source)) {
  try {
    await readFile(path.join(rootDir, relativePath));
  } catch {
    fail(`missing allowlisted logo source: ${relativePath}`);
  }
}
if (!failures.some((item) => item.startsWith('missing allowlisted logo source'))) pass('all 12 allowlisted logo sources exist');

if (generated.includes('src: item.thumbnail || item.path')
  && /async function listBrandLogosFromHttp\(\) \{\s*return \[\];\s*\}/.test(generated)) {
  pass('generated gallery uses thumbnails and never scans a directory listing');
} else {
  fail('generated gallery thumbnail or directory-listing boundary is missing');
}

const listFiles = async (dir, prefix = '') => {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...await listFiles(path.join(dir, entry.name), relativePath));
    else files.push(relativePath);
  }
  return files;
};
const actualPublicFiles = (await listFiles(publicArtifactDir)).sort();
const expectedPublicFiles = [
  ...publicConfig.entrypoints,
  ...publicConfig.logos.flatMap((logo) => [logo.publicPath, logo.thumbnailPath]),
  'asset-manifest.json'
].sort();
if (JSON.stringify(actualPublicFiles) === JSON.stringify(expectedPublicFiles)) pass('public artifact contains only allowlisted files');
else fail('public artifact file set differs from the allowlist');

const forbiddenArtifactMatch = actualPublicFiles.find((file) => publicConfig.forbiddenArtifactNames.some((name) => file.includes(name)));
if (!forbiddenArtifactMatch && !actualPublicFiles.some((file) => file.startsWith('brands/'))) {
  pass('public artifact excludes private, source, and brands-directory files');
} else {
  fail(`forbidden public artifact entry: ${forbiddenArtifactMatch || 'brands/'}`);
}

let webpValid = true;
let animatedWebpValid = true;
for (const logo of publicConfig.logos) {
  for (const relativePath of [logo.publicPath, logo.thumbnailPath]) {
    const content = await readFile(path.join(publicArtifactDir, relativePath));
    if (content.subarray(0, 4).toString('ascii') !== 'RIFF' || content.subarray(8, 12).toString('ascii') !== 'WEBP') {
      webpValid = false;
    }
    if (relativePath === logo.publicPath && path.extname(logo.source).toLowerCase() === '.gif'
      && !content.includes(Buffer.from('ANIM'))) animatedWebpValid = false;
  }
}
if (webpValid) pass('all public logo media and thumbnails are WebP');
else fail('one or more public logo outputs are not valid WebP containers');
if (animatedWebpValid) pass('animated source logos remain animated in public output');
else fail('one or more animated logos lost animation in public output');

const manifestHashMismatch = [];
for (const record of publicArtifactManifest.files) {
  const content = await readFile(path.join(publicArtifactDir, record.path));
  if (content.byteLength !== record.bytes || sha256(content) !== record.sha256) manifestHashMismatch.push(record.path);
}
if (!manifestHashMismatch.length) pass('public artifact hashes and byte counts match its manifest');
else fail(`public artifact manifest mismatch: ${manifestHashMismatch.join(', ')}`);

const { budgets } = publicArtifactManifest;
if (budgets.initialLocalWorstCaseBytes <= budgets.initialTransferBudgetBytes) pass('local initial-transfer budget');
else fail(`local initial transfer ${budgets.initialLocalWorstCaseBytes} exceeds ${budgets.initialTransferBudgetBytes}`);
if (budgets.thumbnailBytes <= budgets.thumbnailBudgetBytes) pass('logo thumbnail budget');
else fail(`logo thumbnails ${budgets.thumbnailBytes} exceed ${budgets.thumbnailBudgetBytes}`);

const syntaxCheck = spawnSync(process.execPath, ['--check', path.join(rootDir, 'landing-3d.js')], { encoding: 'utf8' });
if (syntaxCheck.status === 0) pass('landing-3d.js syntax');
else fail(`landing-3d.js syntax: ${syntaxCheck.stderr.trim()}`);

const generatedScript = [...generated.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)]
  .map((match) => match[1])
  .join('\n');
const generatedSyntax = spawnSync(process.execPath, ['--check', '-'], { input: generatedScript, encoding: 'utf8' });
if (generatedSyntax.status === 0) pass('generated overlay inline JavaScript syntax');
else fail(`generated overlay inline JavaScript syntax: ${generatedSyntax.stderr.trim()}`);

if (failures.length) {
  for (const failure of failures) console.error(`FAIL ${failure}`);
  process.exitCode = 1;
} else {
  console.log('Landing demo verification passed.');
}

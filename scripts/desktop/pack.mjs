import { allowedPackageFile, assertPackageContents } from './package-files.mjs';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

const root = path.join(import.meta.dirname, '..', '..');
const dist = path.join(root, 'dist');
const payload = path.join(dist, 'desktop-payload');
const windows = process.platform === 'win32';
const essayEdition = process.argv.includes('--essays');
const productName = essayEdition ? 'TrueDraft' : 'CollegeAtlas';
const packageName = productName;
const version = essayEdition ? '0.2.0' : '0.3.0';
const iconName = essayEdition ? 'essay-icon' : 'atlas-icon';
const nodeName = windows ? 'node.exe' : 'node';

function run(command, args, env = process.env) {
  const result = spawnSync(command, args, { cwd: root, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${path.basename(command)} exited with ${result.status}`);
}

function buildPayload() {
  // Clear generated output before tracing; broad 'dist' globs also match required package runtime folders.
  fs.rmSync(dist, { recursive: true, force: true });
  run(process.execPath, ['--test', 'scripts/desktop/package-files.test.mjs']);
  run(process.execPath, [fileURLToPath(import.meta.resolve('next/dist/bin/next')), 'build'], {
    ...process.env, TRUEDRAFT_DESKTOP_BUILD: '1', NEXT_TELEMETRY_DISABLED: '1',
    BETTER_AUTH_SECRET: randomBytes(32).toString('hex'),
  });
  fs.rmSync(payload, { recursive: true, force: true });
  const standalone = path.join(root, '.next', 'standalone');
  fs.cpSync(standalone, payload, { recursive: true, dereference: true, filter: file => allowedPackageFile(file, standalone) });
  for (const runtime of ['app-route-turbo.runtime.prod.js', 'app-page-turbo.runtime.prod.js']) {
    if (!fs.existsSync(path.join(payload, 'node_modules', 'next', 'dist', 'compiled', 'next-server', runtime))) throw new Error(`Required Next.js runtime missing from payload: ${runtime}`);
  }
  for (const file of fs.readdirSync(payload)) {
    if (/^\.env(?:\.|$)/.test(file)) fs.unlinkSync(path.join(payload, file));
  }
  fs.cpSync(path.join(root, '.next', 'static'), path.join(payload, '.next', 'static'), { recursive: true });
  if (fs.existsSync(path.join(root, 'public'))) fs.cpSync(path.join(root, 'public'), path.join(payload, 'public'), { recursive: true });
  fs.copyFileSync(process.execPath, path.join(payload, nodeName));
  for (const folder of [path.dirname(process.execPath), path.dirname(path.dirname(process.execPath)),
    path.join(path.dirname(path.dirname(process.execPath)), 'node_modules', `node-bin-${process.platform}-${process.arch}`)]) {
    const license = path.join(folder, 'LICENSE');
    if (fs.existsSync(license)) {
      fs.copyFileSync(license, path.join(payload, 'NODE-LICENSE.txt'));
      break;
    }
  }
  fs.copyFileSync(path.join(import.meta.dirname, 'launch.mjs'), path.join(payload, 'launch.mjs'));
  if (essayEdition) {
    fs.writeFileSync(path.join(payload, 'essay-edition'), 'essays\n');
  }
  fs.copyFileSync(path.join(import.meta.dirname, `${iconName}.png`), path.join(payload, 'product-icon.png'));
  fs.copyFileSync(path.join(root, 'LICENSE'), path.join(payload, 'LICENSE'));
  fs.copyFileSync(path.join(root, essayEdition ? 'docs/ESSAYS_DESKTOP.md' : 'docs/COLLEGEATLAS_DESKTOP.md'), path.join(payload, 'RELEASE_NOTES.md'));
  fs.mkdirSync(path.join(payload, 'data'), { recursive: true });
  fs.copyFileSync(path.join(root, 'data', 'global-schools.json'), path.join(payload, 'data', 'global-schools.json'));
  fs.cpSync(path.join(root, 'data', 'cds'), path.join(payload, 'data', 'cds'), { recursive: true, filter: file => !file.includes(`${path.sep}research`) });
  fs.cpSync(path.join(root, 'data', 'admission-deadlines'), path.join(payload, 'data', 'admission-deadlines'), { recursive: true, filter: file => !file.includes(`${path.sep}research`) });
  fs.cpSync(path.join(root, 'data', 'supplements'), path.join(payload, 'data', 'supplements'), { recursive: true });
  fs.cpSync(path.join(root, 'drizzle-sqlite'), path.join(payload, 'drizzle-sqlite'), { recursive: true });
  const nativeFile = `${process.platform}-${process.arch}.node`;
  const sqliteDirectory = path.join(payload, 'node_modules', 'better-sqlite3');
  const tracedModules = path.join(payload, '.next', 'node_modules');
  const aliases = fs.existsSync(tracedModules) ? fs.readdirSync(tracedModules).filter(name => name.startsWith('better-sqlite3-')) : [];
  const nativePath = path.join(sqliteDirectory, 'prebuilds');
  fs.mkdirSync(nativePath, { recursive: true });
  fs.copyFileSync(path.join(root, 'node_modules', 'better-sqlite3', 'prebuilds', nativeFile), path.join(nativePath, nativeFile));
  for (const file of fs.readdirSync(nativePath)) {
    if (file !== nativeFile) fs.unlinkSync(path.join(nativePath, file));
  }
  for (const name of aliases) {
    const alias = path.join(tracedModules, name);
    // Turbopack uses a directory link here. Installers and signed bundles need actual files.
    fs.rmSync(alias, { recursive: true, force: true });
    fs.cpSync(sqliteDirectory, alias, { recursive: true });
  }

  const starter = path.join(payload, 'starter.sqlite');
  const env = { ...process.env, DATABASE_PATH: starter };
  for (const script of ['migrate', 'seed', 'import-scorecard', 'import-cds', 'import-supplements']) {
    run(process.execPath, [fileURLToPath(import.meta.resolve('tsx/cli')), '--conditions=react-server', `scripts/${script}.ts`], env);
  }
  buildSync({
    absWorkingDir: root, entryPoints: ['scripts/migrate.ts', 'scripts/retention.ts'], outdir: payload,
    outExtension: { '.js': '.cjs' }, bundle: true, platform: 'node', target: 'node22',
    conditions: ['react-server'], external: ['better-sqlite3'],
  });
  assertPackageContents(payload);
}

function packMac() {
  const bundle = path.join(dist, `${productName}.app`);
  const contents = path.join(bundle, 'Contents');
  fs.rmSync(bundle, { recursive: true, force: true });
  fs.cpSync(payload, path.join(contents, 'Resources'), { recursive: true });
  fs.mkdirSync(path.join(contents, 'MacOS'));
  const launcher = fs.readFileSync(path.join(import.meta.dirname, 'mac-launch.sh'), 'utf8');
  fs.writeFileSync(path.join(contents, 'MacOS', packageName), launcher, { mode: 0o755 });
  let plist = fs.readFileSync(path.join(import.meta.dirname, 'Info.plist'), 'utf8');
  plist = plist.replace('<key>CFBundleExecutable</key><string>TrueDraft</string>', `<key>CFBundleExecutable</key><string>${packageName}</string>`)
    .replace('com.truedraft.desktop', essayEdition ? 'com.truedraft.essays' : 'com.truedraft.desktop')
    .replace('<key>CFBundleName</key><string>TrueDraft</string>', `<key>CFBundleName</key><string>${productName}</string>`)
    .replace('<key>CFBundleShortVersionString</key><string>0.2.3</string>', `<key>CFBundleShortVersionString</key><string>${version}</string>`)
    .replace('<key>LSUIElement</key>', '<key>CFBundleIconFile</key><string>product-icon.icns</string>\n  <key>LSUIElement</key>');
  fs.copyFileSync(path.join(import.meta.dirname, `${iconName}.icns`), path.join(contents, 'Resources', 'product-icon.icns'));
  fs.writeFileSync(path.join(contents, 'Info.plist'), plist);
  run('codesign', ['--force', '--deep', '--sign', '-', bundle]);
  const zip = path.join(dist, `${packageName}-macOS-${process.arch}.zip`);
  if (fs.existsSync(zip)) fs.unlinkSync(zip);
  run('ditto', ['-c', '-k', '--keepParent', bundle, zip]);
}

function packLinux() {
  const directory = path.join(dist, packageName);
  fs.rmSync(directory, { recursive: true, force: true });
  fs.mkdirSync(directory, { recursive: true });
  fs.cpSync(payload, path.join(directory, 'payload'), { recursive: true });
  for (const [source, target] of [['linux-launch.sh', packageName], ['linux-install.sh', 'install.sh'], ['linux-install.mjs', 'install.mjs']]) {
    fs.copyFileSync(path.join(import.meta.dirname, source), path.join(directory, target));
    fs.chmodSync(path.join(directory, target), 0o755);
  }
  fs.copyFileSync(path.join(root, 'docs', essayEdition ? 'ESSAYS_DESKTOP.md' : 'COLLEGEATLAS_DESKTOP.md'), path.join(directory, 'README.md'));
  run('tar', ['-czf', path.join(dist, `${packageName}-Linux-${process.arch}.tar.gz`), '-C', dist, packageName]);
}

buildPayload();
if (windows) run('pwsh', ['-NoProfile', '-File', path.join(import.meta.dirname, 'pack-windows.ps1'), ...(essayEdition ? ['-EssayEdition'] : [])]);
else if (process.platform === 'darwin') packMac();

else if (process.platform === 'linux') packLinux();

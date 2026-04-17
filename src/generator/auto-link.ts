import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { PolyiconConfig } from '../config/config';
import { Logger } from '../utils/logger';

type PackageManager = 'npm' | 'yarn' | 'pnpm';

export async function autoLink(
  config: PolyiconConfig,
  projectDir: string,
  logger: Logger,
  skipInstall: boolean
): Promise<void> {
  logger.step('Auto-linking font and dependencies...');

  // Step 1: Ensure react-native-vector-icons is installed
  if (!skipInstall) {
    ensureVectorIconsInstalled(projectDir, logger);
  }

  // Step 2: Update react-native.config.js
  updateReactNativeConfig(config, projectDir, logger);

  // Step 3: Run react-native-asset to link fonts
  runReactNativeAsset(projectDir, logger);
}

function detectPackageManager(projectDir: string): PackageManager {
  if (fs.existsSync(path.join(projectDir, 'yarn.lock'))) return 'yarn';
  if (fs.existsSync(path.join(projectDir, 'pnpm-lock.yaml'))) return 'pnpm';
  return 'npm';
}

function ensureVectorIconsInstalled(projectDir: string, logger: Logger): void {
  const pkgJsonPath = path.join(projectDir, 'package.json');

  if (!fs.existsSync(pkgJsonPath)) {
    logger.warning('No package.json found. Skipping dependency check.');
    return;
  }

  const pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
  const allDeps = {
    ...(pkgJson.dependencies || {}),
    ...(pkgJson.devDependencies || {}),
  };

  if (allDeps['react-native-vector-icons']) {
    logger.detail('react-native-vector-icons already installed');
    return;
  }

  const pm = detectPackageManager(projectDir);
  const installCmd =
    pm === 'yarn'
      ? 'yarn add react-native-vector-icons'
      : pm === 'pnpm'
      ? 'pnpm add react-native-vector-icons'
      : 'npm install react-native-vector-icons';

  logger.info(`Installing react-native-vector-icons via ${pm}...`);
  try {
    execSync(installCmd, { cwd: projectDir, stdio: 'inherit' });
    logger.success('react-native-vector-icons installed');
  } catch (err) {
    logger.error(`Failed to install react-native-vector-icons: ${(err as Error).message}`);
    logger.info(`  Run manually: ${installCmd}`);
  }
}

function updateReactNativeConfig(
  config: PolyiconConfig,
  projectDir: string,
  logger: Logger
): void {
  const configPath = path.join(projectDir, 'react-native.config.js');
  const fontsDir = path.dirname(config.output.font_file);
  const assetPath = `./${fontsDir}/`;

  if (!fs.existsSync(configPath)) {
    // Create new config
    const content = `module.exports = {
  project: {
    ios: {},
    android: {},
  },
  assets: ['${assetPath}'],
};
`;
    fs.writeFileSync(configPath, content, 'utf8');
    logger.success(`Created react-native.config.js with assets path "${assetPath}"`);
    return;
  }

  // File exists — check if assets path is already there
  const existing = fs.readFileSync(configPath, 'utf8');

  if (existing.includes(assetPath) || existing.includes(`'${fontsDir}'`) || existing.includes(`"${fontsDir}"`)) {
    logger.detail(`react-native.config.js already includes "${assetPath}"`);
    return;
  }

  // Try to safely inject the path into the assets array
  const updated = injectAssetPath(existing, assetPath);

  if (updated && updated !== existing) {
    fs.writeFileSync(configPath, updated, 'utf8');
    logger.success(`Updated react-native.config.js with assets path "${assetPath}"`);
  } else {
    logger.warning(
      `Could not auto-update react-native.config.js. Please add "${assetPath}" to your assets array manually.`
    );
  }
}

function injectAssetPath(content: string, assetPath: string): string | null {
  // Match: assets: [ ... ]
  const assetsArrayRegex = /assets\s*:\s*\[([^\]]*)\]/;
  const match = content.match(assetsArrayRegex);

  if (match) {
    const inside = match[1].trim();
    const newInside = inside
      ? `${inside.replace(/,\s*$/, '')}, '${assetPath}'`
      : `'${assetPath}'`;
    return content.replace(assetsArrayRegex, `assets: [${newInside}]`);
  }

  // No assets array found — try to inject before the closing brace of module.exports
  const moduleExportsRegex = /(module\.exports\s*=\s*\{[\s\S]*?)(\n\}\s*;?\s*)$/;
  const exportsMatch = content.match(moduleExportsRegex);

  if (exportsMatch) {
    const body = exportsMatch[1].replace(/,\s*$/, '');
    return content.replace(
      moduleExportsRegex,
      `${body},\n  assets: ['${assetPath}'],${exportsMatch[2]}`
    );
  }

  return null;
}

function runReactNativeAsset(projectDir: string, logger: Logger): void {
  logger.info('Running react-native-asset to link fonts...');

  try {
    execSync('npx react-native-asset', {
      cwd: projectDir,
      stdio: 'inherit',
    });
    logger.success('Fonts linked successfully');
  } catch (err) {
    logger.warning(
      'react-native-asset failed. You may need to install it: npm install -g react-native-asset'
    );
    logger.info('  Or run manually: npx react-native-asset');
  }
}

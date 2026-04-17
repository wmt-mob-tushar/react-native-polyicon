import * as path from 'path';
import { PolyiconConfig } from '../config/config';
import { Logger } from '../utils/logger';
import { loadSvgs } from './svg-loader';
import { generateFont } from './font-generator';
import { generateFontelloConfig } from './config-generator';
import { generateComponent } from './component-generator';
import { autoLink } from './auto-link';

export interface GenerateOptions {
  config: PolyiconConfig;
  projectDir: string;
  verbose: boolean;
  recursive: boolean;
  skipLink?: boolean;
  skipInstall?: boolean;
}

export async function generate(options: GenerateOptions): Promise<void> {
  const { config, projectDir, verbose, recursive, skipLink, skipInstall } = options;
  const logger = new Logger(verbose);

  const startTime = Date.now();

  logger.banner(
    'React Native Polyicon',
    `Generating icon font: "${config.name}"`
  );

  // 1. Load SVG files
  logger.step('Loading SVG files...');
  const svgDir = path.resolve(projectDir, config.input.svg_dir);
  const icons = loadSvgs(svgDir, logger, recursive);

  // 2. Generate TTF font
  const fontPath = path.resolve(projectDir, config.output.font_file);
  const { glyphs } = await generateFont(
    icons,
    config.name,
    fontPath,
    logger
  );

  // 3. Generate Fontello config.json
  const configPath = path.resolve(projectDir, config.output.config_file);
  await generateFontelloConfig(
    icons,
    glyphs,
    config.name,
    config.css_prefix || 'icon-',
    configPath,
    logger
  );

  // 4. Generate React Native Icon component
  const componentPath = path.resolve(projectDir, config.output.component_file);
  generateComponent(
    glyphs,
    config.name,
    config.component_name,
    config.css_prefix || 'icon-',
    path.resolve(projectDir, config.output.config_file),
    componentPath,
    logger
  );

  // Auto-link: install dependencies, update react-native.config.js, link fonts
  if (!skipLink) {
    try {
      await autoLink(config, projectDir, logger, skipInstall ?? false);
    } catch (err) {
      logger.warning(`Auto-link step failed: ${(err as Error).message}`);
      logger.info('  You can re-run with --no-link and link manually.');
    }
  }

  // Summary
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  logger.newline();
  logger.step('Generation complete!');
  logger.success(`${icons.length} icon(s) processed in ${elapsed}s`);
  logger.newline();
  logger.info('Generated files:');
  logger.info(`  Font:      ${config.output.font_file}`);
  logger.info(`  Config:    ${config.output.config_file}`);
  logger.info(`  Component: ${config.output.component_file}`);
  logger.newline();

  if (skipLink) {
    logger.info('Skipped auto-link. Manual steps:');
    logger.info('  1. npm install react-native-vector-icons');
    logger.info(`  2. Add "./${path.dirname(config.output.font_file)}/" to assets in react-native.config.js`);
    logger.info('  3. npx react-native-asset');
    logger.newline();
  }

  logger.info('Usage:');
  logger.info(`  import { Icon } from './${config.output.component_file.replace(/\.(tsx?|jsx?)$/, '')}';`);
  logger.info(`  <Icon name="${config.css_prefix || 'icon-'}${icons[0]?.name || 'example'}" size={24} color="#000" />`);
}

export { loadSvgs } from './svg-loader';
export { generateFont, FontGlyph, FontResult } from './font-generator';
export { generateFontelloConfig, FontelloConfig } from './config-generator';
export { generateComponent } from './component-generator';

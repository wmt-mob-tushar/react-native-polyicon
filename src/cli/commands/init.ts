import * as fs from 'fs';
import * as path from 'path';
import { Logger } from '../../utils/logger';
import { DEFAULT_CONFIG } from '../../config/config';

const CONFIG_TEMPLATE = `# react-native-polyicon configuration
# Docs: https://github.com/wmt-mob-tushar/react-native-polyicon

# Icon set name - becomes the font family name
name: AppIcons

# Custom React Native component name (auto-derived from name if omitted)
# component_name: AppIcon

# CSS prefix for icon names in Fontello config (default: "icon-")
css_prefix: "icon-"

output:
  # Output .ttf font file path
  font_file: src/assets/fonts/app-icons.ttf

  # Output Fontello-compatible config.json path
  config_file: src/icons/config.json

  # Output React Native Icon component path (.tsx, .ts, .jsx, or .js)
  component_file: src/icons/Icon.tsx

input:
  # Directory containing source SVG files
  svg_dir: assets/icons/svg
`;

export function runInit(projectDir: string, force: boolean): void {
  const logger = new Logger();

  logger.banner('React Native Polyicon', 'Initializing project...');

  const configPath = path.resolve(projectDir, 'react-native-polyicon.yaml');
  const svgDir = path.resolve(projectDir, DEFAULT_CONFIG.input.svg_dir);

  // Create config file
  if (fs.existsSync(configPath) && !force) {
    logger.warning('Configuration file already exists: react-native-polyicon.yaml');
    logger.info('Use --force to overwrite.');
  } else {
    fs.writeFileSync(configPath, CONFIG_TEMPLATE, 'utf8');
    logger.success('Created: react-native-polyicon.yaml');
  }

  // Create SVG input directory
  if (!fs.existsSync(svgDir)) {
    fs.mkdirSync(svgDir, { recursive: true });
    logger.success(`Created: ${DEFAULT_CONFIG.input.svg_dir}/`);
  } else {
    logger.info(`SVG directory already exists: ${DEFAULT_CONFIG.input.svg_dir}/`);
  }

  // Create assets/fonts directory
  const fontsDir = path.resolve(projectDir, 'src/assets/fonts');
  if (!fs.existsSync(fontsDir)) {
    fs.mkdirSync(fontsDir, { recursive: true });
    logger.success('Created: src/assets/fonts/');
  }

  // Create icons output directory
  const iconsDir = path.resolve(projectDir, 'src/icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
    logger.success('Created: src/icons/');
  }

  logger.newline();
  logger.step('Project initialized!');
  logger.newline();
  logger.info('Next steps:');
  logger.info(`  1. Place your SVG icons in "${DEFAULT_CONFIG.input.svg_dir}/"`);
  logger.info('  2. (Optional) Edit "react-native-polyicon.yaml" to customize paths');
  logger.info('  3. Run: npx react-native-polyicon generate');
  logger.newline();
}

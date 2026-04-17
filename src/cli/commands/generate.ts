import * as path from 'path';
import { findConfigFile, loadConfig } from '../../config/loader';
import { validateConfig } from '../../config/validator';
import { generate } from '../../generator';
import { Logger } from '../../utils/logger';

export interface GenerateCommandOptions {
  config?: string;
  verbose: boolean;
  recursive: boolean;
  skipLink?: boolean;
  skipInstall?: boolean;
}

export async function runGenerate(
  projectDir: string,
  options: GenerateCommandOptions
): Promise<void> {
  const logger = new Logger(options.verbose);

  // Find configuration file
  let configPath: string;

  if (options.config) {
    configPath = path.resolve(projectDir, options.config);
  } else {
    const found = findConfigFile(projectDir);
    if (!found) {
      logger.error(
        'No configuration file found. Run "npx react-native-polyicon init" first.'
      );
      logger.info(
        'Or specify a config file: npx react-native-polyicon generate --config path/to/config.yaml'
      );
      process.exit(1);
    }
    configPath = found;
  }

  logger.detail(`Using config: ${configPath}`);

  // Load configuration
  const config = loadConfig(configPath);

  // Validate configuration
  const validation = validateConfig(config, projectDir);

  for (const warning of validation.warnings) {
    logger.warning(warning);
  }

  if (!validation.valid) {
    logger.error('Configuration validation failed:');
    for (const error of validation.errors) {
      logger.error(`  - ${error}`);
    }
    process.exit(1);
  }

  // Run generation pipeline
  try {
    await generate({
      config,
      projectDir,
      verbose: options.verbose,
      recursive: options.recursive,
      skipLink: options.skipLink,
      skipInstall: options.skipInstall,
    });
  } catch (err) {
    logger.error(`Generation failed: ${(err as Error).message}`);
    if (options.verbose) {
      console.error(err);
    }
    process.exit(1);
  }
}

import { Command } from 'commander';
import { runInit } from './commands/init';
import { runGenerate } from './commands/generate';

const pkg = require('../../package.json');

export function createCli(): Command {
  const program = new Command();

  program
    .name('react-native-polyicon')
    .description('Zero-config icon font generator for React Native. Turn SVGs into a type-safe icon font.')
    .version(pkg.version);

  // init command
  program
    .command('init')
    .description('Initialize project with config file and directory structure')
    .option('-f, --force', 'Overwrite existing configuration', false)
    .action((options) => {
      runInit(process.cwd(), options.force);
    });

  // generate command
  program
    .command('generate')
    .description('Generate icon font, Fontello config, and React Native component from SVGs')
    .option('-c, --config <path>', 'Path to configuration file')
    .option('-v, --verbose', 'Enable verbose logging', false)
    .option('-r, --recursive', 'Scan SVG subdirectories recursively', false)
    .option('--no-link', 'Skip auto-linking (dependency install, react-native.config.js update, font linking)')
    .option('--no-install', 'Skip installing react-native-vector-icons if missing')
    .action(async (options) => {
      await runGenerate(process.cwd(), {
        config: options.config,
        verbose: options.verbose,
        recursive: options.recursive,
        skipLink: options.link === false,
        skipInstall: options.install === false,
      });
    });

  return program;
}

export async function run(): Promise<void> {
  const program = createCli();
  await program.parseAsync(process.argv);
}

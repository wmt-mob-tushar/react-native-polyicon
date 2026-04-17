import chalk from 'chalk';

export class Logger {
  private verbose: boolean;

  constructor(verbose: boolean = false) {
    this.verbose = verbose;
  }

  info(message: string): void {
    console.log(chalk.blue('i') + ' ' + message);
  }

  success(message: string): void {
    console.log(chalk.green('\u2713') + ' ' + message);
  }

  warning(message: string): void {
    console.log(chalk.yellow('\u26A0') + ' ' + chalk.yellow(message));
  }

  error(message: string): void {
    console.error(chalk.red('\u2717') + ' ' + chalk.red(message));
  }

  detail(message: string): void {
    if (this.verbose) {
      console.log(chalk.gray('  ' + message));
    }
  }

  step(message: string): void {
    console.log('\n' + chalk.bold.cyan(message));
  }

  newline(): void {
    console.log();
  }

  banner(title: string, subtitle?: string): void {
    console.log();
    console.log(chalk.bold.magenta(`  ${'='.repeat(50)}`));
    console.log(chalk.bold.magenta(`  ${title}`));
    if (subtitle) {
      console.log(chalk.gray(`  ${subtitle}`));
    }
    console.log(chalk.bold.magenta(`  ${'='.repeat(50)}`));
    console.log();
  }
}

import chalk from 'chalk';

export class Logger {
  static info(message: string): void {
    console.log(`${chalk.blue('[INFO]')} ${chalk.white(message)}`);
  }

  static success(message: string): void {
    console.log(`${chalk.green('[SUCCESS]')} ${chalk.white(message)}`);
  }

  static warn(message: string): void {
    console.log(`${chalk.yellow('[WARN]')} ${chalk.white(message)}`);
  }

  static error(message: string, error?: Error): void {
    console.log(`${chalk.red('[ERROR]')} ${chalk.white(message)}`);
    if (error) {
      console.log(chalk.red(error.stack || error.message));
    }
  }

  static command(user: string, command: string): void {
    console.log(`${chalk.magenta('[COMMAND]')} ${chalk.cyan(user)} executou: ${chalk.yellow(command)}`);
  }

  static database(message: string): void {
    console.log(`${chalk.cyan('[DATABASE]')} ${chalk.white(message)}`);
  }

  static event(event: string, message: string): void {
    console.log(`${chalk.hex('#FFA500')(`[EVENT: ${event.toUpperCase()}]`)} ${chalk.white(message)}`);
  }
}

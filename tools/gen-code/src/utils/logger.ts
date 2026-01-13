/**
 * Logger utility for colored console output and progress indicators
 */

import chalk from "chalk";
import ora, { type Ora } from "ora";

export class Logger {
  private verbose: boolean;

  constructor(verbose = false) {
    this.verbose = verbose;
  }

  /**
   * Display ASCII art banner
   */
  banner(): void {
    console.log(chalk.cyan.bold("\n╔═══════════════════════════════════════════╗"));
    console.log(chalk.cyan.bold("║                                           ║"));
    console.log(chalk.cyan.bold("║         ") + chalk.white.bold("@tools/gen-code") + chalk.cyan.bold("               ║"));
    console.log(chalk.cyan.bold("║                                           ║"));
    console.log(chalk.cyan.bold("║  ") + chalk.gray("Code Generator from Config") + chalk.cyan.bold("       ║"));
    console.log(chalk.cyan.bold("║                                           ║"));
    console.log(chalk.cyan.bold("╚═══════════════════════════════════════════╝\n"));
  }

  /**
   * Log informational message (blue)
   */
  info(message: string): void {
    console.log(chalk.blue("ℹ"), message);
  }

  /**
   * Log success message (green)
   */
  success(message: string): void {
    console.log(chalk.green("✔"), message);
  }

  /**
   * Log warning message (yellow)
   */
  warning(message: string): void {
    console.log(chalk.yellow("⚠"), message);
  }

  /**
   * Log error message (red)
   */
  error(message: string): void {
    console.error(chalk.red("✖"), message);
  }

  /**
   * Log debug message (gray, only in verbose mode)
   */
  debug(message: string): void {
    if (this.verbose) {
      console.log(chalk.gray("⚙"), chalk.gray(message));
    }
  }

  /**
   * Create and return a spinner for long-running operations
   */
  spinner(text: string): Ora {
    return ora({
      text,
      color: "cyan",
      spinner: "dots",
    });
  }

  /**
   * Log a divider line
   */
  divider(): void {
    console.log(chalk.gray("─".repeat(50)));
  }

  /**
   * Log a section header
   */
  section(title: string): void {
    console.log("\n" + chalk.bold.underline(title) + "\n");
  }

  /**
   * Log a summary of generation results
   */
  summary(total: number, succeeded: number, failed: number): void {
    this.divider();
    this.section("Generation Summary");
    
    console.log(`  Total applications:    ${chalk.bold(total)}`);
    console.log(`  ${chalk.green("✔")} Succeeded:           ${chalk.green.bold(succeeded)}`);
    
    if (failed > 0) {
      console.log(`  ${chalk.red("✖")} Failed:              ${chalk.red.bold(failed)}`);
    }
    
    this.divider();
    console.log();
  }
}

/**
 * Create a default logger instance
 */
export function createLogger(verbose = false): Logger {
  return new Logger(verbose);
}

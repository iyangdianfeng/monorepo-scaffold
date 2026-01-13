/**
 * CLI entry point for @tools/gen-code
 * 
 * This is a Deno-based CLI tool that generates frontend code artifacts
 * from YAML configuration files using Plop.js and Handlebars templates.
 */

import { Command } from "@cliffy/command";
import { loadConfig } from "./config/loader.ts";
import { createLogger } from "./utils/logger.ts";
import { checkOutputDirExists, validateAppConfig, logGenerationStart, logGenerationComplete, logGenerationError } from "./generators/base.ts";
import { getGenerator } from "./generators/index.ts";
import { createPlopInstance } from "./utils/plop-loader.ts";
import plopfile from "./plopfile.ts";

const VERSION = "0.1.0";

/**
 * Main CLI command
 */
const command = new Command()
  .name("gen-code")
  .version(VERSION)
  .description("Generate frontend code artifacts from YAML configuration")
  .option("-c, --config <path:string>", "Path to YAML configuration file (required)", {
    required: true,
  })
  .option("-v, --verbose", "Enable verbose logging")
  .action(async (options: { config: string; verbose?: boolean }) => {
    const logger = createLogger(options.verbose);
    let exitCode = 0;

    try {
      // Display banner
      logger.banner();

      // Load and validate configuration
      logger.info(`Loading configuration from: ${options.config}`);
      const spinner = logger.spinner("Loading configuration...");
      spinner.start();

      const config = await loadConfig(options.config);
      
      // Handle both 'packages' and 'apps' for backward compatibility
      const packages = config.packages ?? config.apps ?? [];
      
      spinner.succeed(`Configuration loaded (${packages.length} package(s) found)`);

      logger.debug(`Config version: ${config.version}`);
      logger.debug(`Packages to generate: ${packages.map((pkg) => pkg.name).join(", ")}`);

      // Validate all apps before generation
      logger.section("Validating Configuration");
      
      for (const app of packages) {
        logger.info(`Validating package: ${app.name} (type: ${app.type})`);
        
        const validation = validateAppConfig(app);
        if (!validation.valid) {
          logger.error(`Validation failed for app: ${app.name}`);
          for (const error of validation.errors) {
            logger.error(`  - ${error}`);
          }
          exitCode = 1;
          Deno.exit(exitCode);
        }

        // Check if output directory already exists
        logger.debug(`Checking if directory exists: ${app.outputDir}`);
        logger.debug(`Current working directory: ${Deno.cwd()}`);
        
        const exists = await checkOutputDirExists(app.outputDir);
        logger.debug(`Directory exists result: ${exists}`);
        
        if (exists) {
          logger.error(`Output directory already exists: ${app.outputDir}`);
          logger.warning("Please remove or rename the existing directory before generating.");
          exitCode = 1;
          Deno.exit(exitCode);
        }

        logger.success(`App validated: ${app.name}`);
      }

      // Initialize Plop
      logger.section("Initializing Generator");
      logger.debug("Loading Plop configuration...");
      
      const plop = await createPlopInstance(plopfile, Deno.cwd());
      logger.success("Generator initialized");

      // Generate apps
      logger.section("Generating Packages");

      let succeeded = 0;
      let failed = 0;

      for (const app of packages) {
        try {
          logGenerationStart(app.name, app.type);

          const genSpinner = logger.spinner(`Generating ${app.name}...`);
          genSpinner.start();

          // Get the generator for this app type
          const generatorFactory = getGenerator(app.type);
          const generator = generatorFactory(plop);

          logger.debug(`Running generator for ${app.name}`);
          logger.debug(`Generator name: ${generator.name}`);
          
          // Run the generator with app config
          const result = await generator.runActions(app);
          
          logger.debug(`Generator result: ${JSON.stringify(result)}`);

          genSpinner.succeed();
          logGenerationComplete(app.name, app.outputDir);
          succeeded++;
        } catch (error) {
          logger.error(`Failed to generate app: ${app.name}`);
          logGenerationError(app.name, error as Error);
          failed++;
          exitCode = 1;
          // Stop on first failure
          break;
        }
      }

      // Display summary
      logger.summary(packages.length, succeeded, failed);

      if (succeeded > 0) {
        logger.section("Next Steps");
        logger.info("For each generated application:");
        logger.info("  1. cd <output-directory>");
        logger.info("  2. pnpm install");
        logger.info("  3. pnpm dev");
        logger.divider();
      }

    } catch (error) {
      logger.error("Fatal error occurred:");
      logger.error((error as Error).message);
      
      if (options.verbose && (error as Error).stack) {
        logger.debug("Stack trace:");
        logger.debug((error as Error).stack || "");
      }
      
      exitCode = 1;
    }

    Deno.exit(exitCode);
  });

/**
 * Main entry point
 */
if (import.meta.main) {
  await command.parse(Deno.args);
}

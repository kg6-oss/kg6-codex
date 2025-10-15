#!/usr/bin/env node

import { Command } from 'commander';
import { ConfigLoader } from '../config/ConfigLoader';
import { ReviewCommand } from './commands/ReviewCommand';
import { ExplainCommand } from './commands/ExplainCommand';
import { CommitMessageCommand } from './commands/CommitMessageCommand';
import { RefactorCommand } from './commands/RefactorCommand';
import { TestSuggestCommand } from './commands/TestSuggestCommand';
import { SecurityScanCommand } from './commands/SecurityScanCommand';
import { DocsCommand } from './commands/DocsCommand';
import { PRSummaryCommand } from './commands/PRSummaryCommand';
import { MentorCommand } from './commands/MentorCommand';
import { ConfigCommand } from './commands/ConfigCommand';
import { VersionCommand } from './commands/VersionCommand';

const program = new Command();

program
  .name('ai-dev')
  .description('AI Developer Assistant - Automate, accelerate, and improve your software development lifecycle')
  .version('1.0.0');

// Global options
program
  .option('-c, --config <path>', 'Path to configuration file')
  .option('-v, --verbose', 'Enable verbose output')
  .option('-d, --debug', 'Enable debug mode')
  .option('--no-color', 'Disable colored output');

// Load configuration
program.hook('preAction', async (thisCommand) => {
  const options = thisCommand.opts();
  
  try {
    const config = await ConfigLoader.loadConfiguration(options.config);
    
    // Override config with CLI options
    const configOverride: any = {};
    if (options.verbose) {
      configOverride.output = { ...config.output, verbose: true };
    }
    if (options.debug) {
      configOverride.debug = true;
    }
    if (options.noColor) {
      configOverride.output = { ...config.output, colorize: false };
    }
    
    const finalConfig = { ...config, ...configOverride };
    
    // Store config in program for use by commands
    (program as any).config = finalConfig;
  } catch (error) {
    console.error(`Failed to load configuration: ${error instanceof Error ? error.message : 'Unknown error'}`);
    process.exit(1);
  }
});

// Register commands
program.addCommand(new ReviewCommand());
program.addCommand(new ExplainCommand());
program.addCommand(new CommitMessageCommand());
program.addCommand(new RefactorCommand());
program.addCommand(new TestSuggestCommand());
program.addCommand(new SecurityScanCommand());
program.addCommand(new DocsCommand());
program.addCommand(new PRSummaryCommand());
program.addCommand(new MentorCommand());
program.addCommand(new ConfigCommand());
program.addCommand(new VersionCommand());

// Handle unknown commands
program.on('command:*', () => {
  console.error(`Unknown command: ${program.args.join(' ')}`);
  console.log('Use --help to see available commands');
  process.exit(1);
});

// Handle errors
program.on('error', (error) => {
  console.error(`Error: ${error.message}`);
  process.exit(1);
});

// Parse arguments
program.parse();

// If no command is provided, show help
if (!process.argv.slice(2).length) {
  program.outputHelp();
}

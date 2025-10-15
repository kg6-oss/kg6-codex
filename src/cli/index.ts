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
  .option('--no-color', 'Disable colored output')
  // LLM Provider options
  .option('--llm-provider <provider>', 'LLM provider (openai, ollama, gemini)')
  .option('--llm-model <model>', 'LLM model name')
  .option('--llm-temperature <temp>', 'LLM temperature (0-1)', parseFloat)
  .option('--llm-max-tokens <tokens>', 'LLM max tokens', parseInt)
  // OpenAI options
  .option('--openai-api-key <key>', 'OpenAI API key')
  .option('--openai-base-url <url>', 'OpenAI base URL')
  .option('--openai-organization <org>', 'OpenAI organization ID')
  // Gemini options
  .option('--gemini-api-key <key>', 'Google Gemini API key')
  .option('--gemini-model <model>', 'Gemini model name')
  // Ollama options
  .option('--ollama-enabled', 'Enable Ollama')
  .option('--ollama-base-url <url>', 'Ollama base URL')
  .option('--ollama-model <model>', 'Ollama model name')
  // GitHub options
  .option('--github-token <token>', 'GitHub personal access token')
  .option('--github-base-url <url>', 'GitHub API base URL')
  // Git options
  .option('--git-repo-path <path>', 'Git repository path')
  .option('--git-default-branch <branch>', 'Default git branch')
  .option('--git-include-staged', 'Include staged changes')
  .option('--git-include-unstaged', 'Include unstaged changes')
  // Output options
  .option('--output-format <format>', 'Output format (console, markdown, json, html, file)')
  .option('--output-path <path>', 'Output file path')
  .option('--output-verbose', 'Enable verbose output')
  .option('--output-colorize', 'Enable colored output')
  // Security options
  .option('--security-enabled', 'Enable security scanning')
  .option('--security-severity <severities>', 'Security severity levels (comma-separated)')
  .option('--security-categories <categories>', 'Security categories (comma-separated)')
  // File pattern options
  .option('--file-patterns <patterns>', 'File patterns to include (comma-separated)')
  .option('--exclude-patterns <patterns>', 'File patterns to exclude (comma-separated)');

// Load configuration
program.hook('preAction', async (thisCommand) => {
  const options = thisCommand.opts();
  
  try {
    const config = await ConfigLoader.loadConfiguration(options.config);
    
    // Override config with CLI options
    const configOverride: any = {};
    
    // Basic options
    if (options.verbose) {
      configOverride.output = { ...config.output, verbose: true };
    }
    if (options.debug) {
      configOverride.debug = true;
    }
    if (options.noColor) {
      configOverride.output = { ...config.output, colorize: false };
    }
    
    // LLM Provider options
    if (options.llmProvider) {
      configOverride.llm = { ...config.llm, provider: options.llmProvider };
    }
    if (options.llmModel) {
      configOverride.llm = { ...config.llm, model: options.llmModel };
    }
    if (options.llmTemperature !== undefined) {
      configOverride.llm = { ...config.llm, temperature: options.llmTemperature };
    }
    if (options.llmMaxTokens !== undefined) {
      configOverride.llm = { ...config.llm, maxTokens: options.llmMaxTokens };
    }
    
    // OpenAI options
    if (options.openaiApiKey || options.openaiBaseUrl || options.openaiOrganization) {
      configOverride.openai = { ...config.openai };
      if (options.openaiApiKey) configOverride.openai.apiKey = options.openaiApiKey;
      if (options.openaiBaseUrl) configOverride.openai.baseUrl = options.openaiBaseUrl;
      if (options.openaiOrganization) configOverride.openai.organization = options.openaiOrganization;
    }
    
    // Gemini options
    if (options.geminiApiKey || options.geminiModel) {
      configOverride.gemini = { ...config.gemini };
      if (options.geminiApiKey) configOverride.gemini.apiKey = options.geminiApiKey;
      if (options.geminiModel) configOverride.gemini.model = options.geminiModel;
    }
    
    // Ollama options
    if (options.ollamaEnabled !== undefined || options.ollamaBaseUrl || options.ollamaModel) {
      configOverride.ollama = { ...config.ollama };
      if (options.ollamaEnabled !== undefined) configOverride.ollama.enabled = options.ollamaEnabled;
      if (options.ollamaBaseUrl) configOverride.ollama.baseUrl = options.ollamaBaseUrl;
      if (options.ollamaModel) configOverride.ollama.model = options.ollamaModel;
    }
    
    // GitHub options
    if (options.githubToken || options.githubBaseUrl) {
      configOverride.github = { ...config.github };
      if (options.githubToken) configOverride.github.token = options.githubToken;
      if (options.githubBaseUrl) configOverride.github.baseUrl = options.githubBaseUrl;
    }
    
    // Git options
    if (options.gitRepoPath || options.gitDefaultBranch || options.gitIncludeStaged !== undefined || options.gitIncludeUnstaged !== undefined) {
      configOverride.git = { ...config.git };
      if (options.gitRepoPath) configOverride.git.repoPath = options.gitRepoPath;
      if (options.gitDefaultBranch) configOverride.git.defaultBranch = options.gitDefaultBranch;
      if (options.gitIncludeStaged !== undefined) configOverride.git.includeStaged = options.gitIncludeStaged;
      if (options.gitIncludeUnstaged !== undefined) configOverride.git.includeUnstaged = options.gitIncludeUnstaged;
    }
    
    // Output options
    if (options.outputFormat || options.outputPath || options.outputVerbose !== undefined || options.outputColorize !== undefined) {
      configOverride.output = { ...config.output };
      if (options.outputFormat) configOverride.output.format = options.outputFormat;
      if (options.outputPath) configOverride.output.outputPath = options.outputPath;
      if (options.outputVerbose !== undefined) configOverride.output.verbose = options.outputVerbose;
      if (options.outputColorize !== undefined) configOverride.output.colorize = options.outputColorize;
    }
    
    // Security options
    if (options.securityEnabled !== undefined || options.securitySeverity || options.securityCategories) {
      configOverride.security = { ...config.security };
      if (options.securityEnabled !== undefined) configOverride.security.enabled = options.securityEnabled;
      if (options.securitySeverity) {
        configOverride.security.severity = options.securitySeverity.split(',').map((s: string) => s.trim()) as any;
      }
      if (options.securityCategories) {
        configOverride.security.categories = options.securityCategories.split(',').map((s: string) => s.trim()) as any;
      }
    }
    
    // File pattern options
    if (options.filePatterns) {
      configOverride.filePatterns = options.filePatterns.split(',').map((p: string) => p.trim());
    }
    if (options.excludePatterns) {
      configOverride.excludePatterns = options.excludePatterns.split(',').map((p: string) => p.trim());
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

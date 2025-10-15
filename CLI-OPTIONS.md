# CLI Options for Global Installation

This document explains how to use the AI Developer Assistant (`ai-dev`) when installed globally via npm without local configuration files.

## Overview

When you install the package globally with `npm install -g kg6-codex`, it can't access your local `.env` files or configuration files. Instead, you can pass all configuration options directly via command-line arguments.

## Installation

```bash
npm install -g kg6-codex
```

## Basic Usage

```bash
ai-dev <command> [options]
```

## Available CLI Options

### LLM Provider Configuration

```bash
--llm-provider <provider>     # LLM provider: openai, ollama, gemini
--llm-model <model>           # Model name (e.g., gpt-4, llama2, gemini-pro)
--llm-temperature <temp>      # Temperature (0-1, default: 0.7)
--llm-max-tokens <tokens>     # Maximum tokens (default: 1000)
```

### OpenAI Configuration

```bash
--openai-api-key <key>        # Your OpenAI API key (required for OpenAI)
--openai-base-url <url>       # Custom OpenAI API base URL
--openai-organization <org>   # OpenAI organization ID
```

### Google Gemini Configuration

```bash
--gemini-api-key <key>        # Your Google Gemini API key (required for Gemini)
--gemini-model <model>        # Gemini model name (default: gemini-pro)
```

### Ollama Configuration

```bash
--ollama-enabled              # Enable Ollama (local LLM)
--ollama-base-url <url>       # Ollama base URL (default: http://localhost:11434)
--ollama-model <model>        # Ollama model name
```

### GitHub Integration

```bash
--github-token <token>        # GitHub personal access token
--github-base-url <url>       # GitHub API base URL (for GitHub Enterprise)
```

### Git Configuration

```bash
--git-repo-path <path>        # Git repository path
--git-default-branch <branch> # Default branch name
--git-include-staged          # Include staged changes
--git-include-unstaged        # Include unstaged changes
```

### Output Configuration

```bash
--output-format <format>      # Output format: console, markdown, json, html, file
--output-path <path>          # Output file path (for file format)
--output-verbose              # Enable verbose output
--output-colorize             # Enable colored output
```

### Security Scanning

```bash
--security-enabled            # Enable security scanning
--security-severity <levels>  # Severity levels: low,medium,high,critical
--security-categories <cats>  # Categories: injection,auth,crypto,etc.
```

### File Patterns

```bash
--file-patterns <patterns>    # Include patterns (comma-separated)
--exclude-patterns <patterns> # Exclude patterns (comma-separated)
```

## Example Commands

### Code Review with OpenAI

```bash
ai-dev review \
  --llm-provider openai \
  --openai-api-key sk-your-openai-key-here \
  --llm-model gpt-4 \
  --output-format console \
  --verbose
```

### Code Explanation with Gemini

```bash
ai-dev explain \
  --llm-provider gemini \
  --gemini-api-key your-gemini-key \
  --file-patterns "src/**/*.ts,src/**/*.js" \
  --output-format markdown \
  --output-path explanation.md
```

### Security Scan

```bash
ai-dev security-scan \
  --llm-provider openai \
  --openai-api-key sk-your-key \
  --security-enabled \
  --security-severity high,critical \
  --file-patterns "src/**/*.ts"
```

### Commit Message Generation

```bash
ai-dev commit-msg \
  --llm-provider ollama \
  --ollama-enabled \
  --ollama-model llama2 \
  --git-include-staged \
  --output-format console
```

### Documentation Generation

```bash
ai-dev docs \
  --llm-provider openai \
  --openai-api-key sk-your-key \
  --file-patterns "src/**/*.ts" \
  --output-format markdown \
  --output-path docs/api.md
```

## Environment Variables Alternative

You can also set environment variables instead of using CLI options:

```bash
export LLM_PROVIDER=openai
export OPENAI_API_KEY=sk-your-key-here
export LLM_MODEL=gpt-4

ai-dev review --verbose
```

## Configuration Priority

CLI options have the highest priority and override:
1. Configuration files
2. Environment variables
3. Default values

## Getting Help

```bash
ai-dev --help                    # Show global options
ai-dev <command> --help          # Show command-specific options
ai-dev config show              # Show current configuration
```

## Common Use Cases

### Quick Setup Script

Create a shell script to avoid typing long commands:

```bash
#!/bin/bash
# review.sh
ai-dev review \
  --llm-provider openai \
  --openai-api-key "$OPENAI_API_KEY" \
  --llm-model gpt-4 \
  --output-format console \
  --verbose
```

### Alias for Frequent Use

Add to your shell profile (`.bashrc`, `.zshrc`):

```bash
alias ai-review="ai-dev review --llm-provider openai --openai-api-key $OPENAI_API_KEY"
alias ai-explain="ai-dev explain --llm-provider openai --openai-api-key $OPENAI_API_KEY"
```

## Troubleshooting

### API Key Issues
- Ensure your API key is valid and has sufficient credits
- Check if you're using the correct provider-specific option

### Permission Issues
- Make sure you have read access to the files you want to analyze
- Check git repository permissions

### Network Issues
- Verify your internet connection
- Check if you need to configure proxy settings
- Ensure firewall allows outbound connections to API endpoints

## Security Notes

- Never commit API keys to version control
- Use environment variables or secure key management for production
- Consider using shorter-lived API keys for better security

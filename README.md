# AI Developer Assistant

A modular, open-source AI Developer Assistant designed to automate, accelerate, and improve the software development lifecycle. This command-line tool helps developers review, understand, document, refactor, test, and secure code using AI models while maintaining privacy, extensibility, and open access.

## 🌟 Features

### Core Capabilities
- **Code Review & Analysis**: Identify logical errors, style issues, and missing documentation
- **Code Understanding**: Explain commits, diffs, or functions in plain English
- **Code Improvement**: Suggest refactoring improvements and cleaner structures
- **Testing Automation**: Generate test case templates and suggest missing edge cases
- **Security Scanning**: Detect common vulnerabilities and security issues
- **Documentation Generation**: Auto-generate docstrings, changelogs, and API documentation
- **Developer Mentorship**: Provide constructive feedback on code quality and maintainability

### Key Benefits
- **Privacy-First**: Supports both local (offline) and remote LLMs
- **Modular Architecture**: Cleanly layered, technology-agnostic using Hexagonal Architecture
- **Extensible**: Plugin-ready system for custom adapters and integrations
- **CLI-First**: Optimized for command-line workflows with potential IDE extensions

## 🚀 Quick Start

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/ai-developer-assistant.git
cd ai-developer-assistant

# Install dependencies
npm install

# Build the project
npm run build

# Install globally (optional)
npm install -g .
```

### Configuration

1. Copy the example configuration:
```bash
cp env.example .env
```

2. Configure your AI provider:
```bash
# For OpenAI
export OPENAI_API_KEY="your-openai-api-key"

# For Ollama (local)
export OLLAMA_BASE_URL="http://localhost:11434"

# For Gemini
export GEMINI_API_KEY="your-gemini-api-key"
```

3. Create a configuration file:
```bash
cp ai-dev.config.yaml ai-dev.config.local.yaml
# Edit ai-dev.config.local.yaml with your preferences
```

### Basic Usage

```bash
# Review your latest changes
ai-dev review

# Explain what changed in your last commit
ai-dev explain

# Generate a commit message
ai-dev commit-msg

# Suggest test cases for new code
ai-dev test-suggest

# Scan for security issues
ai-dev security-scan

# Generate documentation
ai-dev docs
```

## 📖 Command Reference

### Code Review
```bash
ai-dev review [options]
```
Analyze and review code changes with AI-powered feedback.

**Options:**
- `--staged`: Review staged changes only
- `--unstaged`: Review unstaged changes only
- `--base <ref>`: Base reference for comparison
- `--head <ref>`: Head reference for comparison
- `--post-github`: Post review comments to GitHub PR
- `--format <format>`: Output format (console, markdown, json)

### Code Explanation
```bash
ai-dev explain [options]
```
Explain commits or functions in plain English.

**Options:**
- `--level <level>`: Explanation depth (basic, detailed, expert)
- `--include-examples`: Include code examples
- `--style <style>`: Explanation style (formal, casual, technical)

### Commit Message Generation
```bash
ai-dev commit-msg [options]
```
Generate commit message suggestions based on changes.

**Options:**
- `--style <style>`: Commit message style (conventional, simple, detailed)
- `--max-length <length>`: Maximum message length
- `--include-body`: Include commit body

### Refactoring Suggestions
```bash
ai-dev refactor [options]
```
Suggest refactoring improvements for cleaner code.

**Options:**
- `--focus <focus>`: Focus area (performance, readability, maintainability)
- `--severity <severity>`: Minimum suggestion severity (low, medium, high)

### Test Generation
```bash
ai-dev test-suggest [options]
```
Generate test case templates and suggestions.

**Options:**
- `--framework <framework>`: Test framework (jest, mocha, vitest)
- `--type <type>`: Test type (unit, integration, e2e)
- `--coverage-target <target>`: Target coverage percentage

### Security Scanning
```bash
ai-dev security-scan [options]
```
Detect vulnerabilities and security issues.

**Options:**
- `--severity <severity>`: Minimum severity level (low, medium, high, critical)
- `--categories <categories>`: Security categories to scan
- `--include-dependencies`: Scan dependency vulnerabilities

### Documentation Generation
```bash
ai-dev docs [options]
```
Generate documentation for code.

**Options:**
- `--format <format>`: Documentation format (markdown, jsdoc, tsdoc)
- `--include-examples`: Include code examples
- `--include-parameters`: Include parameter documentation

### PR Summary
```bash
ai-dev pr-summary [options]
```
Summarize pull request changes.

**Options:**
- `--pr <number>`: Pull request number
- `--include-metrics`: Include change metrics
- `--style <style>`: Summary style (brief, detailed, technical)

### Developer Mentorship
```bash
ai-dev mentor [options]
```
Get educational feedback on code quality and best practices.

**Options:**
- `--level <level>`: Experience level (beginner, intermediate, advanced)
- `--focus <focus>`: Focus areas (clean-code, patterns, performance)
- `--include-resources`: Include learning resources

## 🏗️ Architecture

The AI Developer Assistant follows **Hexagonal Architecture** (Ports & Adapters) principles:

```
┌─────────────────────┐
│   CLI / IDE / API   │  ← Driving Adapters
│  (Inbound Ports)    │
└─────────┬───────────┘
          │
┌─────────▼───────────┐
│  Application Core   │  ← Domain Entities + Use Cases
│ (Domain Layer)      │
└─────────┬───────────┘
          │
┌─────────▼───────────┐
│ Infrastructure      │  ← Git, LLM, GitHub, Output
│   Adapters          │    (Outbound Adapters)
└─────────────────────┘
```

### Domain Layer
- **Entities**: `Diff`, `ReviewComment`, `ReviewReport`, `CodeBlock`, `TestSuggestion`, `SecurityIssue`, `DocSuggestion`
- **Ports**: Interfaces for external dependencies (`DiffProviderPort`, `LLMPort`, `OutputPort`, etc.)
- **Use Cases**: Business logic (`ReviewCodeUseCase`, `ExplainCodeUseCase`, etc.)

### Adapters Layer
- **Inbound**: CLI commands, VS Code Extension, HTTP API
- **Outbound**: Git (simple-git), LLM (OpenAI/Ollama), GitHub (Octokit), Output (console/markdown)

## 🔧 Configuration

### Environment Variables

```bash
# LLM Configuration
OPENAI_API_KEY=your-openai-api-key
OPENAI_BASE_URL=https://api.openai.com/v1
OLLAMA_BASE_URL=http://localhost:11434
GEMINI_API_KEY=your-gemini-api-key

# GitHub Integration
GITHUB_TOKEN=your-github-token
GITHUB_BASE_URL=https://api.github.com

# Output Configuration
AI_DEV_OUTPUT_FORMAT=console
AI_DEV_VERBOSE=true
AI_DEV_COLORIZE=true
```

### Configuration File (`ai-dev.config.yaml`)

```yaml
llm:
  provider: "openai"  # or "ollama" or "gemini"
  model: "gpt-4"
  temperature: 0.7
  maxTokens: 2000

openai:
  apiKey: "${OPENAI_API_KEY}"
  baseUrl: "https://api.openai.com/v1"

ollama:
  enabled: true
  baseUrl: "http://localhost:11434"
  model: "llama2"

gemini:
  apiKey: "${GEMINI_API_KEY}"
  model: "gemini-pro"
  temperature: 0.7
  maxTokens: 2000

github:
  token: "${GITHUB_TOKEN}"
  baseUrl: "https://api.github.com"

output:
  format: "console"
  colorize: true
  verbose: false

security:
  enabled: true
  severity: ["medium", "high", "critical"]
  categories: ["injection", "authentication", "authorization"]

test:
  enabled: true
  framework: "jest"
  coverageTarget: 80

documentation:
  enabled: true
  format: "markdown"
  includeExamples: true
```

## 🔌 Extensibility

### Custom Adapters

The system is designed to be easily extensible. You can create custom adapters by implementing the domain ports:

```typescript
// Custom LLM Provider
export class CustomLLMProvider implements LLMProvider {
  async generateResponse(messages: LLMMessage[]): Promise<LLMResponse> {
    // Your custom implementation
  }
}

// Custom Output Format
export class CustomOutputAdapter implements OutputPort {
  async displayReviewReport(report: ReviewReport): Promise<void> {
    // Your custom output logic
  }
}
```

### Plugin System

```typescript
// Register custom adapters
const llmAdapter = new LLMAdapter(config);
llmAdapter.registerProvider('custom', new CustomLLMProvider());

const outputAdapter = new OutputAdapter();
outputAdapter.registerFormat('custom', new CustomOutputAdapter());
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test suite
npm test -- --testPathPattern=GitAdapter

# Run tests in watch mode
npm run test:watch
```

## 🐳 Docker Support

### Using Docker

```bash
# Build the Docker image
docker build -t ai-dev-assistant .

# Run with Ollama
docker-compose up -d ollama
docker-compose up ai-dev-assistant

# Run with environment variables
docker run -e OPENAI_API_KEY=your-key ai-dev-assistant review
```

### Docker Compose

```yaml
version: '3.8'
services:
  ollama:
    image: ollama/ollama
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama

  ai-dev-assistant:
    build: .
    depends_on:
      - ollama
    environment:
      - OLLAMA_BASE_URL=http://ollama:11434
    volumes:
      - .:/workspace
    working_dir: /workspace
```

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup

```bash
# Clone and install
git clone https://github.com/your-org/ai-developer-assistant.git
cd ai-developer-assistant
npm install

# Run in development mode
npm run dev

# Build and test
npm run build
npm test
```

### Project Structure

```
src/
├── domain/           # Core business logic
│   ├── entities/     # Domain entities
│   ├── ports/        # Interface definitions
│   └── usecases/     # Business use cases
├── adapters/         # External integrations
│   ├── inbound/      # CLI, API adapters
│   └── outbound/     # Git, LLM, GitHub adapters
├── config/           # Configuration management
└── utils/            # Utility functions
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with TypeScript and Node.js
- Uses [Commander.js](https://github.com/tj/commander.js) for CLI
- Integrates with [OpenAI](https://openai.com) and [Ollama](https://ollama.ai)
- Inspired by modern development practices and clean architecture principles

## 📞 Support

- 📖 [Documentation](https://github.com/your-org/ai-developer-assistant/wiki)
- 🐛 [Issue Tracker](https://github.com/your-org/ai-developer-assistant/issues)
- 💬 [Discussions](https://github.com/your-org/ai-developer-assistant/discussions)
- 📧 [Email Support](mailto:support@ai-dev-assistant.com)

---

**Made with ❤️ by the AI Developer Assistant team**
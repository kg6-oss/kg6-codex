import { DiffProviderPort, TestGeneratorPort, OutputPort, Diff, CodeBlock } from '../ports';
import { TestSuggestion } from '../entities/TestSuggestion';

export interface TestSuggestionsOptions {
  readonly baseRef?: string;
  readonly headRef?: string;
  readonly includeStaged?: boolean;
  readonly includeUnstaged?: boolean;
  readonly filePatterns?: string[];
  readonly excludePatterns?: string[];
  readonly outputFormat?: 'console' | 'markdown' | 'json' | 'html' | 'file';
  readonly outputPath?: string;
  readonly framework?: 'jest' | 'mocha' | 'vitest' | 'cypress' | 'playwright' | 'generic';
  readonly testType?: 'unit' | 'integration' | 'e2e' | 'performance' | 'security';
  readonly language?: string;
  readonly includeSetup?: boolean;
  readonly includeTeardown?: boolean;
  readonly coverageTarget?: number;
}

export interface SuggestTestsUseCase {
  execute(options?: TestSuggestionsOptions): Promise<TestSuggestion[]>;
}

export class SuggestTestsUseCaseImpl implements SuggestTestsUseCase {
  constructor(
    private readonly diffProvider: DiffProviderPort,
    private readonly testGenerator: TestGeneratorPort,
    private readonly outputPort: OutputPort
  ) {}

  async execute(options: TestSuggestionsOptions = {}): Promise<TestSuggestion[]> {
    try {
      // Get diffs
      const diffs = await this.diffProvider.getDiffs({
        baseRef: options.baseRef,
        headRef: options.headRef,
        includeStaged: options.includeStaged,
        includeUnstaged: options.includeUnstaged,
        filePatterns: options.filePatterns,
        excludePatterns: options.excludePatterns,
      });

      if (diffs.length === 0) {
        throw new Error('No changes found to suggest tests for');
      }

      // Generate test suggestions for each diff
      const allSuggestions: TestSuggestion[] = [];
      for (const diff of diffs) {
        const suggestions = await this.generateTestSuggestions(diff, options);
        allSuggestions.push(...suggestions);
      }

      // Output the suggestions
      await this.outputPort.displayTestSuggestions(allSuggestions, {
        format: options.outputFormat || 'console',
        outputPath: options.outputPath,
      });

      return allSuggestions;
    } catch (error) {
      await this.outputPort.displayError(`Test suggestion generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  private async generateTestSuggestions(diff: Diff, options: TestSuggestionsOptions): Promise<TestSuggestion[]> {
    // Skip binary files
    if (diff.isBinary) {
      return [];
    }

    // Convert diff to code blocks
    const codeBlocks = this.convertDiffToCodeBlocks(diff);
    
    if (codeBlocks.length === 0) {
      return [];
    }

    // Generate test suggestions
    const suggestions = await this.testGenerator.generateTestsForMultiple(codeBlocks, {
      framework: options.framework || 'jest',
      testType: options.testType || 'unit',
      language: options.language || diff.language || 'typescript',
      includeSetup: options.includeSetup,
      includeTeardown: options.includeTeardown,
      coverageTarget: options.coverageTarget,
    });

    return suggestions;
  }

  private convertDiffToCodeBlocks(diff: Diff): CodeBlock[] {
    const codeBlocks: any[] = [];
    
    // Focus on added lines for test generation
    const addedLines = diff.hunks
      .flatMap(hunk => hunk.lines.filter(line => line.type === 'added'))
      .map(line => line.content);

    if (addedLines.length === 0) {
      return codeBlocks;
    }

    // Group consecutive lines into code blocks
    let currentBlock = '';
    let startLine = 1;
    
    for (let i = 0; i < addedLines.length; i++) {
      const line = addedLines[i];
      
      // Simple heuristic: if line looks like a function/class start, start a new block
      if (line && this.isBlockStart(line) && currentBlock) {
        // Save current block
        codeBlocks.push({
          content: currentBlock.trim(),
          language: diff.language || 'typescript',
          startLine,
          endLine: startLine + currentBlock.split('\n').length - 1,
          filePath: diff.filePath,
        });
        
        // Start new block
        currentBlock = line || '';
        startLine = i + 1;
      } else {
        currentBlock += (currentBlock ? '\n' : '') + (line || '');
      }
    }
    
    // Add the last block
    if (currentBlock) {
      codeBlocks.push({
        content: currentBlock.trim(),
        language: diff.language,
        startLine,
        endLine: startLine + currentBlock.split('\n').length - 1,
        filePath: diff.filePath,
      });
    }

    return codeBlocks;
  }

  private isBlockStart(line: string): boolean {
    const trimmed = line.trim();
    
    // Common patterns that indicate the start of a new code block
    const patterns = [
      /^(export\s+)?(async\s+)?function\s+/,
      /^(export\s+)?class\s+/,
      /^(export\s+)?interface\s+/,
      /^(export\s+)?type\s+/,
      /^(export\s+)?const\s+\w+\s*=\s*\(/,
      /^(export\s+)?let\s+\w+\s*=\s*\(/,
      /^(export\s+)?var\s+\w+\s*=\s*\(/,
      /^@\w+/, // Decorators
      /^(public|private|protected)\s+/,
      /^(static\s+)?(async\s+)?\w+\s*\(/, // Method definitions
    ];
    
    return patterns.some(pattern => pattern.test(trimmed));
  }
}

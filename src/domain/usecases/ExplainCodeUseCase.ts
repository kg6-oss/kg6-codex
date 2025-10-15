import { DiffProviderPort, LLMPort, OutputPort, Diff } from '../ports';

export interface ExplainCodeOptions {
  readonly baseRef?: string;
  readonly headRef?: string;
  readonly includeStaged?: boolean;
  readonly includeUnstaged?: boolean;
  readonly filePatterns?: string[];
  readonly excludePatterns?: string[];
  readonly outputFormat?: 'console' | 'markdown' | 'json' | 'html' | 'file';
  readonly outputPath?: string;
  readonly level?: 'beginner' | 'intermediate' | 'advanced';
  readonly includeExamples?: boolean;
}

export interface ExplainCodeUseCase {
  execute(options?: ExplainCodeOptions): Promise<string>;
}

export class ExplainCodeUseCaseImpl implements ExplainCodeUseCase {
  constructor(
    private readonly diffProvider: DiffProviderPort,
    private readonly llmPort: LLMPort,
    private readonly outputPort: OutputPort
  ) {}

  async execute(options: ExplainCodeOptions = {}): Promise<string> {
    try {
      // Get diffs
      const diffOptions: any = {
        includeStaged: options.includeStaged,
        includeUnstaged: options.includeUnstaged,
      };
      
      if (options.baseRef) {
        diffOptions.baseRef = options.baseRef;
      }
      if (options.headRef) {
        diffOptions.headRef = options.headRef;
      }
      if (options.filePatterns) {
        diffOptions.filePatterns = options.filePatterns;
      }
      if (options.excludePatterns) {
        diffOptions.excludePatterns = options.excludePatterns;
      }
      
      const diffs = await this.diffProvider.getDiffs(diffOptions);

      if (diffs.length === 0) {
        throw new Error('No changes found to explain');
      }

      // Explain each diff
      const explanations: string[] = [];
      for (const diff of diffs) {
        const explanation = await this.explainDiff(diff, options);
        explanations.push(explanation);
      }

      // Combine explanations
      const combinedExplanation = this.combineExplanations(explanations, diffs);

      // Output the explanation
      const outputOptions: any = {
        format: options.outputFormat || 'console',
      };
      
      if (options.outputPath) {
        outputOptions.outputPath = options.outputPath;
      }
      
      await this.outputPort.displayMessage(combinedExplanation, outputOptions);

      return combinedExplanation;
    } catch (error) {
      await this.outputPort.displayError(`Explanation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  private async explainDiff(diff: Diff, options: ExplainCodeOptions): Promise<string> {
    // Skip binary files
    if (diff.isBinary) {
      return `\n## ${diff.filePath}\n\nThis is a binary file and cannot be explained in detail.\n`;
    }

    // Create prompt for LLM
    const prompt = this.createExplanationPrompt(diff, options);
    const messages = [
      {
        role: 'system' as const,
        content: 'You are an expert software developer and teacher. Explain code changes in a clear, educational way that helps developers understand what was changed and why.',
      },
      {
        role: 'user' as const,
        content: prompt,
      },
    ];

    try {
      const response = await this.llmPort.generateResponse(messages, {
        temperature: 0.4,
        maxTokens: 1500,
      });

      return response.content;
    } catch (error) {
      return `\n## ${diff.filePath}\n\nUnable to explain this file due to service issues.\n`;
    }
  }

  private createExplanationPrompt(diff: Diff, options: ExplainCodeOptions): string {
    const level = options.level || 'intermediate';
    const includeExamples = options.includeExamples !== false;

    const changes = diff.hunks
      .map(hunk => hunk.lines
        .filter(line => line.type === 'added' || line.type === 'removed')
        .map(line => `${line.type === 'added' ? '+' : '-'}${line.content}`)
        .join('\n')
      )
      .join('\n');

    return `
Explain the following code changes in ${diff.filePath} for a ${level} level developer:

${changes}

Please provide:
1. A summary of what was changed
2. Why these changes were made
3. The impact of these changes
4. Any potential side effects or considerations
${includeExamples ? '5. Examples of how the changed code works' : ''}

Use clear, educational language and explain technical concepts in an accessible way.
`;
  }

  private combineExplanations(explanations: string[], diffs: Diff[]): string {
    const header = `# Code Changes Explanation\n\nThis document explains the recent changes made to the codebase.\n\n`;
    const summary = `## Summary\n\n${diffs.length} file(s) were modified:\n${diffs.map(d => `- ${d.filePath}`).join('\n')}\n\n`;
    const body = explanations.join('\n\n---\n\n');
    
    return header + summary + body;
  }
}

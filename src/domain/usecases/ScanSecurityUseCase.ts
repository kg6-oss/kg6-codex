import { DiffProviderPort, SecurityScannerPort, OutputPort, Diff } from '../ports';
import { SecurityIssue } from '../entities/SecurityIssue';

export interface SecurityScanOptions {
  readonly baseRef?: string;
  readonly headRef?: string;
  readonly includeStaged?: boolean;
  readonly includeUnstaged?: boolean;
  readonly filePatterns?: string[];
  readonly excludePatterns?: string[];
  readonly outputFormat?: 'console' | 'markdown' | 'json' | 'html' | 'file';
  readonly outputPath?: string;
  readonly severity?: ('low' | 'medium' | 'high' | 'critical')[];
  readonly categories?: ('injection' | 'authentication' | 'authorization' | 'cryptography' | 'data_exposure' | 'input_validation' | 'dependency' | 'configuration' | 'logging' | 'other')[];
  readonly includeDependencies?: boolean;
  readonly packageJsonPath?: string;
  readonly lockFilePath?: string;
}

export interface ScanSecurityUseCase {
  execute(options?: SecurityScanOptions): Promise<SecurityIssue[]>;
}

export class ScanSecurityUseCaseImpl implements ScanSecurityUseCase {
  constructor(
    private readonly diffProvider: DiffProviderPort,
    private readonly securityScanner: SecurityScannerPort,
    private readonly outputPort: OutputPort
  ) {}

  async execute(options: SecurityScanOptions = {}): Promise<SecurityIssue[]> {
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
        throw new Error('No changes found to scan for security issues');
      }

      // Convert diffs to code blocks
      const codeBlocks = this.convertDiffsToCodeBlocks(diffs);
      
      // Scan for security issues
      const securityIssues = await this.scanForSecurityIssues(codeBlocks, options);
      
      // Scan for dependency vulnerabilities if requested
      let dependencyVulnerabilities: SecurityIssue[] = [];
      if (options.includeDependencies) {
        dependencyVulnerabilities = await this.scanDependencies(options);
      }

      // Combine all security issues
      const allIssues = [...securityIssues, ...dependencyVulnerabilities];

      // Output the results
      await this.outputPort.displaySecurityIssues(allIssues, {
        format: options.outputFormat || 'console',
        outputPath: options.outputPath,
      });

      return allIssues;
    } catch (error) {
      await this.outputPort.displayError(`Security scan failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw error;
    }
  }

  private convertDiffsToCodeBlocks(diffs: Diff[]): any[] {
    const codeBlocks: any[] = [];
    
    for (const diff of diffs) {
      if (diff.isBinary) {
        continue;
      }

      // Include both old and new content for comprehensive analysis
      if (diff.oldContent) {
        codeBlocks.push({
          content: diff.oldContent,
          language: diff.language,
          startLine: 1,
          endLine: diff.oldContent.split('\n').length,
          filePath: diff.filePath,
        });
      }

      if (diff.newContent) {
        codeBlocks.push({
          content: diff.newContent,
          language: diff.language,
          startLine: 1,
          endLine: diff.newContent.split('\n').length,
          filePath: diff.filePath,
        });
      }
    }

    return codeBlocks;
  }

  private async scanForSecurityIssues(codeBlocks: any[], options: SecurityScanOptions): Promise<SecurityIssue[]> {
    const scanOptions = {
      severity: options.severity || ['low', 'medium', 'high', 'critical'],
      categories: options.categories || ['injection', 'authentication', 'authorization', 'cryptography', 'data_exposure', 'input_validation', 'dependency', 'configuration', 'logging', 'other'],
      includePatterns: options.filePatterns,
      excludePatterns: options.excludePatterns,
    };

    // Scan for general security issues
    const generalIssues = await this.securityScanner.scanCodeBlocks(codeBlocks, scanOptions);
    
    // Scan for hardcoded secrets
    const secretIssues = await this.securityScanner.scanForSecrets(codeBlocks);
    
    // Scan for insecure patterns
    const patternIssues = await this.securityScanner.scanForInsecurePatterns(codeBlocks);

    return [...generalIssues, ...secretIssues, ...patternIssues];
  }

  private async scanDependencies(options: SecurityScanOptions): Promise<SecurityIssue[]> {
    if (!options.packageJsonPath) {
      return [];
    }

    try {
      const vulnerabilities = await this.securityScanner.scanDependencies(
        options.packageJsonPath,
        options.lockFilePath
      );

      // Convert dependency vulnerabilities to SecurityIssue format
      return vulnerabilities.map(vuln => ({
        id: `dep-vuln-${vuln.packageName}-${vuln.version}`,
        severity: vuln.severity,
        category: 'dependency' as const,
        title: `Vulnerability in ${vuln.packageName}`,
        description: vuln.description,
        filePath: options.packageJsonPath!,
        cweId: vuln.cve,
        remediation: vuln.fixedVersion 
          ? `Update ${vuln.packageName} to version ${vuln.fixedVersion} or later`
          : `Review and update ${vuln.packageName}`,
        references: vuln.references,
        metadata: {
          packageName: vuln.packageName,
          version: vuln.version,
          fixedVersion: vuln.fixedVersion,
        },
      }));
    } catch (error) {
      // Return empty array if dependency scanning fails
      return [];
    }
  }
}

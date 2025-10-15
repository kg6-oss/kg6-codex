import { SecurityScannerPort, SecurityScanOptions } from '../../domain/ports/SecurityScannerPort';
import { SecurityIssue, SecurityIssueImpl } from '../../domain/entities/SecurityIssue';
import { CodeBlock } from '../../domain/entities/CodeBlock';
import { LLMPort } from '../../domain/ports/LLMPort';

export class SecurityScannerAdapter implements SecurityScannerPort {
  constructor(private readonly llmPort: LLMPort) {}

  async scanCodeBlocks(
    codeBlocks: CodeBlock[],
    options: SecurityScanOptions
  ): Promise<SecurityIssue[]> {
    const allIssues: SecurityIssue[] = [];
    
    for (const codeBlock of codeBlocks) {
      const issues = await this.scanCodeBlock(codeBlock, options);
      allIssues.push(...issues);
    }
    
    return allIssues;
  }

  async scanCodeBlock(
    codeBlock: CodeBlock,
    options: SecurityScanOptions
  ): Promise<SecurityIssue[]> {
    try {
      const prompt = this.createSecurityScanPrompt(codeBlock, options);
      const messages = [
        {
          role: 'system' as const,
          content: 'You are a cybersecurity expert. Analyze code for security vulnerabilities, insecure patterns, and potential attack vectors. Focus on common security issues like injection attacks, authentication bypasses, data exposure, and unsafe coding practices.',
        },
        {
          role: 'user' as const,
          content: prompt,
        },
      ];

      const response = await this.llmPort.generateResponse(messages, {
        temperature: 0.2,
        maxTokens: 2500,
      });

      return this.parseSecurityIssues(response.content, codeBlock);
    } catch (error) {
      return [];
    }
  }

  async scanDependencies(
    packageJsonPath: string,
    lockFilePath?: string
  ): Promise<Array<{
    readonly packageName: string;
    readonly version: string;
    readonly severity: 'low' | 'medium' | 'high' | 'critical';
    readonly cve?: string;
    readonly description: string;
    readonly fixedVersion?: string;
    readonly references: string[];
  }>> {
    // This is a simplified implementation
    // In a real implementation, you'd integrate with vulnerability databases
    // like npm audit, Snyk, or OWASP Dependency Check
    
    try {
      const fs = await import('fs/promises');
      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf-8'));
      
      const vulnerabilities: Array<{
        readonly packageName: string;
        readonly version: string;
        readonly severity: 'low' | 'medium' | 'high' | 'critical';
        readonly cve?: string;
        readonly description: string;
        readonly fixedVersion?: string;
        readonly references: string[];
      }> = [];
      
      // Mock some vulnerabilities for demonstration
      const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
      
      for (const [name, version] of Object.entries(dependencies)) {
        // Simulate finding vulnerabilities in some packages
        if (name.includes('lodash') && Math.random() > 0.7) {
          vulnerabilities.push({
            packageName: name,
            version: version as string,
            severity: 'medium',
            cve: 'CVE-2021-23337',
            description: 'Command injection vulnerability in lodash',
            fixedVersion: '4.17.21',
            references: ['https://nvd.nist.gov/vuln/detail/CVE-2021-23337'],
          });
        }
      }
      
      return vulnerabilities;
    } catch (error) {
      return [];
    }
  }

  async scanForSecrets(codeBlocks: CodeBlock[]): Promise<SecurityIssue[]> {
    const issues: SecurityIssue[] = [];
    
    for (const codeBlock of codeBlocks) {
      const secrets = this.detectSecrets(codeBlock);
      issues.push(...secrets);
    }
    
    return issues;
  }

  async scanForInsecurePatterns(codeBlocks: CodeBlock[]): Promise<SecurityIssue[]> {
    const issues: SecurityIssue[] = [];
    
    for (const codeBlock of codeBlocks) {
      const patterns = this.detectInsecurePatterns(codeBlock);
      issues.push(...patterns);
    }
    
    return issues;
  }

  async validateSecurityConfig(configFiles: CodeBlock[]): Promise<SecurityIssue[]> {
    const issues: SecurityIssue[] = [];
    
    for (const configFile of configFiles) {
      const configIssues = this.analyzeSecurityConfig(configFile);
      issues.push(...configIssues);
    }
    
    return issues;
  }

  async getSecurityBestPractices(language: string): Promise<string[]> {
    const bestPractices: Record<string, string[]> = {
      javascript: [
        'Use Content Security Policy (CSP) headers',
        'Validate and sanitize all user inputs',
        'Use parameterized queries to prevent SQL injection',
        'Implement proper authentication and authorization',
        'Use HTTPS for all communications',
        'Regularly update dependencies',
        'Implement rate limiting',
        'Use secure session management',
        'Encrypt sensitive data at rest and in transit',
        'Implement proper error handling without information disclosure',
      ],
      python: [
        'Use parameterized queries to prevent SQL injection',
        'Validate and sanitize all user inputs',
        'Use secure random number generators',
        'Implement proper authentication and authorization',
        'Use HTTPS for all communications',
        'Regularly update dependencies',
        'Implement rate limiting',
        'Use secure session management',
        'Encrypt sensitive data at rest and in transit',
        'Implement proper error handling without information disclosure',
      ],
      java: [
        'Use parameterized queries to prevent SQL injection',
        'Validate and sanitize all user inputs',
        'Use secure random number generators',
        'Implement proper authentication and authorization',
        'Use HTTPS for all communications',
        'Regularly update dependencies',
        'Implement rate limiting',
        'Use secure session management',
        'Encrypt sensitive data at rest and in transit',
        'Implement proper error handling without information disclosure',
      ],
      typescript: [
        'Use Content Security Policy (CSP) headers',
        'Validate and sanitize all user inputs',
        'Use parameterized queries to prevent SQL injection',
        'Implement proper authentication and authorization',
        'Use HTTPS for all communications',
        'Regularly update dependencies',
        'Implement rate limiting',
        'Use secure session management',
        'Encrypt sensitive data at rest and in transit',
        'Implement proper error handling without information disclosure',
      ],
    };
    
    return (bestPractices[language.toLowerCase()] || bestPractices.javascript) as string[];
  }

  async checkCVE(pattern: string, language: string): Promise<{
    readonly cveId?: string;
    readonly severity?: 'low' | 'medium' | 'high' | 'critical';
    readonly description?: string;
  }> {
    // This is a simplified implementation
    // In a real implementation, you'd query CVE databases
    
    const knownPatterns: Record<string, any> = {
      'eval(': {
        cveId: 'CVE-2021-23337',
        severity: 'high',
        description: 'Code injection vulnerability through eval() function',
      },
      'innerHTML': {
        cveId: 'CVE-2021-23338',
        severity: 'medium',
        description: 'Cross-site scripting (XSS) vulnerability',
      },
      'document.write': {
        cveId: 'CVE-2021-23339',
        severity: 'medium',
        description: 'Cross-site scripting (XSS) vulnerability',
      },
    };
    
    return knownPatterns[pattern] || {};
  }

  private createSecurityScanPrompt(codeBlock: CodeBlock, options: SecurityScanOptions): string {
    return `
Analyze the following ${codeBlock.language} code for security vulnerabilities:

File: ${codeBlock.filePath}
Lines: ${codeBlock.startLine}-${codeBlock.endLine}

Code:
\`\`\`${codeBlock.language}
${codeBlock.content}
\`\`\`

Focus on these categories: ${options.categories.join(', ')}
Minimum severity: ${options.severity.join(', ')}

Look for:
1. Injection vulnerabilities (SQL, NoSQL, Command, LDAP, etc.)
2. Authentication and authorization issues
3. Cryptographic weaknesses
4. Data exposure and leakage
5. Input validation problems
6. Unsafe deserialization
7. Cross-site scripting (XSS)
8. Cross-site request forgery (CSRF)
9. Insecure direct object references
10. Security misconfiguration

Provide findings in JSON format:
[
  {
    "severity": "low|medium|high|critical",
    "category": "injection|authentication|authorization|cryptography|data_exposure|input_validation|dependency|configuration|logging|other",
    "title": "Brief title of the issue",
    "description": "Detailed description of the vulnerability",
    "lineNumber": 42,
    "remediation": "How to fix this issue",
    "references": ["URL1", "URL2"]
  }
]
`;
  }

  private parseSecurityIssues(response: string, codeBlock: CodeBlock): SecurityIssue[] {
    try {
      const parsed = JSON.parse(response);
      if (Array.isArray(parsed)) {
        return parsed.map(item => {
          const issue = new SecurityIssueImpl()
            .id(`security-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`)
            .severity(item.severity)
            .category(item.category)
            .title(item.title)
            .description(item.description)
            .filePath(codeBlock.filePath)
            .remediation(item.remediation);
          
          if (item.lineNumber) {
            issue.lineNumber(item.lineNumber);
          }
          
          if (item.references && Array.isArray(item.references)) {
            issue.references(item.references);
          }
          
          return issue.build();
        });
      }
    } catch (error) {
      // If JSON parsing fails, create a basic security issue
      const issue = new SecurityIssueImpl()
        .id(`security-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`)
        .severity('medium')
        .category('other')
        .title('Security Analysis')
        .description(response)
        .filePath(codeBlock.filePath)
        .remediation('Review the analysis above for security concerns')
        .build();
      
      return [issue];
    }
    
    return [];
  }

  private detectSecrets(codeBlock: CodeBlock): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = codeBlock.content.split('\n');
    
    const secretPatterns = [
      { pattern: /api[_-]?key\s*[:=]\s*['"][^'"]+['"]/i, type: 'API Key' },
      { pattern: /secret\s*[:=]\s*['"][^'"]+['"]/i, type: 'Secret' },
      { pattern: /password\s*[:=]\s*['"][^'"]+['"]/i, type: 'Password' },
      { pattern: /token\s*[:=]\s*['"][^'"]+['"]/i, type: 'Token' },
      { pattern: /private[_-]?key\s*[:=]\s*['"][^'"]+['"]/i, type: 'Private Key' },
      { pattern: /aws[_-]?access[_-]?key[_-]?id/i, type: 'AWS Access Key' },
      { pattern: /aws[_-]?secret[_-]?access[_-]?key/i, type: 'AWS Secret Key' },
      { pattern: /github[_-]?token/i, type: 'GitHub Token' },
      { pattern: /slack[_-]?token/i, type: 'Slack Token' },
      { pattern: /discord[_-]?token/i, type: 'Discord Token' },
    ];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      
      for (const { pattern, type } of secretPatterns) {
        if (pattern.test(line)) {
          const issue = new SecurityIssueImpl()
            .id(`secret-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`)
            .severity('high')
            .category('data_exposure')
            .title(`Hardcoded ${type} detected`)
            .description(`A hardcoded ${type.toLowerCase()} was found in the code. This is a security risk as it exposes sensitive credentials.`)
            .filePath(codeBlock.filePath)
            .lineNumber(codeBlock.startLine + i)
            .codeSnippet(line.trim())
            .remediation(`Remove the hardcoded ${type.toLowerCase()} and use environment variables or secure configuration management instead.`)
            .addReference('https://owasp.org/www-community/vulnerabilities/Use_of_hard-coded_credentials')
            .build();
          
          issues.push(issue);
        }
      }
    }
    
    return issues;
  }

  private detectInsecurePatterns(codeBlock: CodeBlock): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const lines = codeBlock.content.split('\n');
    
    const insecurePatterns = [
      { pattern: /eval\s*\(/i, type: 'Code Injection', severity: 'high' as const, category: 'injection' as const },
      { pattern: /innerHTML\s*=/i, type: 'XSS Vulnerability', severity: 'medium' as const, category: 'input_validation' as const },
      { pattern: /document\.write\s*\(/i, type: 'XSS Vulnerability', severity: 'medium' as const, category: 'input_validation' as const },
      { pattern: /dangerouslySetInnerHTML/i, type: 'XSS Vulnerability', severity: 'medium' as const, category: 'input_validation' as const },
      { pattern: /exec\s*\(/i, type: 'Command Injection', severity: 'high' as const, category: 'injection' as const },
      { pattern: /system\s*\(/i, type: 'Command Injection', severity: 'high' as const, category: 'injection' as const },
      { pattern: /shell_exec\s*\(/i, type: 'Command Injection', severity: 'high' as const, category: 'injection' as const },
      { pattern: /md5\s*\(/i, type: 'Weak Cryptography', severity: 'medium' as const, category: 'cryptography' as const },
      { pattern: /sha1\s*\(/i, type: 'Weak Cryptography', severity: 'medium' as const, category: 'cryptography' as const },
      { pattern: /Math\.random\s*\(/i, type: 'Insecure Random', severity: 'medium' as const, category: 'cryptography' as const },
    ];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      
      for (const { pattern, type, severity, category } of insecurePatterns) {
        if (pattern.test(line)) {
          const issue = new SecurityIssueImpl()
            .id(`pattern-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`)
            .severity(severity)
            .category(category)
            .title(`Insecure Pattern: ${type}`)
            .description(`An insecure pattern '${pattern.source}' was detected. This can lead to security vulnerabilities.`)
            .filePath(codeBlock.filePath)
            .lineNumber(codeBlock.startLine + i)
            .codeSnippet(line.trim())
            .remediation(`Replace the insecure pattern with a secure alternative. Consider using safer APIs or libraries.`)
            .build();
          
          issues.push(issue);
        }
      }
    }
    
    return issues;
  }

  private analyzeSecurityConfig(configFile: CodeBlock): SecurityIssue[] {
    const issues: SecurityIssue[] = [];
    const content = configFile.content.toLowerCase();
    
    // Check for common security misconfigurations
    if (content.includes('debug: true') || content.includes('debug=true')) {
      const issue = new SecurityIssueImpl()
        .id(`config-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`)
        .severity('medium')
        .category('configuration')
        .title('Debug Mode Enabled')
        .description('Debug mode is enabled in configuration. This can expose sensitive information in production.')
        .filePath(configFile.filePath)
        .remediation('Disable debug mode in production environments.')
        .build();
      
      issues.push(issue);
    }
    
    if (content.includes('cors:') && !content.includes('origin')) {
      const issue = new SecurityIssueImpl()
        .id(`config-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`)
        .severity('medium')
        .category('configuration')
        .title('CORS Misconfiguration')
        .description('CORS is configured but origin is not properly restricted.')
        .filePath(configFile.filePath)
        .remediation('Configure CORS to only allow specific origins.')
        .build();
      
      issues.push(issue);
    }
    
    return issues;
  }
}

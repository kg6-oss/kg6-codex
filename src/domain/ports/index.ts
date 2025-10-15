export * from './DiffProviderPort';
export * from './LLMPort';
export * from './OutputPort';
export * from './GitHubPort';
export * from './TestGeneratorPort';
export * from './SecurityScannerPort';
export * from './DocumentationPort';

// Re-export entities used in ports
export * from '../entities/Diff';
export * from '../entities/ReviewComment';
export * from '../entities/ReviewReport';
export * from '../entities/SecurityIssue';
export * from '../entities/TestSuggestion';
export * from '../entities/DocSuggestion';
export * from '../entities/CodeBlock';

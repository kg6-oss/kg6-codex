import { Command } from 'commander';

export class VersionCommand extends Command {
  constructor() {
    super('version');
    this.description('Show version information');
    
    this.action(() => {
      const packageJson = require('../../../package.json');
      console.log(`AI Developer Assistant v${packageJson.version}`);
      console.log(`Node.js ${process.version}`);
      console.log(`Platform: ${process.platform} ${process.arch}`);
    });
  }
}

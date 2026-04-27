import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

const program = new Command();

program
  .name('agt')
  .description('Agent Governance Toolkit — CLI')
  .version('0.1.0');

program
  .command('validate')
  .description('Validate policy files in a directory')
  .argument('<dir>', 'Policy directory path')
  .action((dir: string) => {
    if (!fs.existsSync(dir)) {
      console.error(`❌ Directory not found: ${dir}`);
      process.exit(1);
    }

    const files = fs.readdirSync(dir).filter(f =>
      f.endsWith('.yaml') || f.endsWith('.yml') || f.endsWith('.json')
    );

    if (files.length === 0) {
      console.error(`❌ No policy files found in ${dir}`);
      process.exit(1);
    }

    let validCount = 0;
    let invalidCount = 0;

    for (const file of files) {
      const filePath = path.join(dir, file);
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        const policy = file.endsWith('.json')
          ? JSON.parse(content)
          : yaml.load(content);

        if (!policy.name || !policy.version || !Array.isArray(policy.rules)) {
          console.error(`❌ ${file}: invalid structure`);
          invalidCount++;
          continue;
        }

        for (const rule of policy.rules) {
          if (!rule.id || !rule.condition || !rule.action) {
            console.error(`❌ ${file}: rule missing required fields`);
            invalidCount++;
            continue;
          }
        }

        console.log(`✅ ${file}: valid (${policy.name} v${policy.version})`);
        validCount++;
      } catch (e) {
        console.error(`❌ ${file}: parse error — ${e}`);
        invalidCount++;
      }
    }

    console.log(`\n${validCount} valid, ${invalidCount} invalid`);
    process.exit(invalidCount > 0 ? 1 : 0);
  });

program
  .command('init')
  .description('Initialize a new policies directory with examples')
  .argument('<dir>', 'Directory to create')
  .action((dir: string) => {
    if (fs.existsSync(dir)) {
      console.error(`❌ Directory already exists: ${dir}`);
      process.exit(1);
    }

    fs.mkdirSync(dir, { recursive: true });

    const examplePolicy = `
name: example-policy
version: 1.0.0
description: Example policy demonstrating all rule types
rules:
  - id: block-destructive-action
    description: Block database deletion in production
    condition: >
      action === 'delete_database' && params.env === 'production'
    action: deny
    message: "Cannot delete production database"

  - id: warn-external-email
    description: Warn on external email sends
    condition: >
      action === 'send_email' && !isInternalDomain(params.to)
    action: warn
    message: "Sending email to external domain"

  - id: log-read-only
    description: Log all read operations
    condition: >
      action.startsWith('read_')
    action: log
    message: "Read operation detected"
`;

    fs.writeFileSync(path.join(dir, 'example.yaml'), examplePolicy.trim());
    console.log(`✅ Created ${dir}/example.yaml`);
    console.log(`   Add your own policies to this directory.`);
  });

program.parse();

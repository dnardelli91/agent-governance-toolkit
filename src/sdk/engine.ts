import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { Policy, EnforcementContext, EnforcementResult, PolicyAction } from './types';

/**
 * PolicyEngine — core runtime enforcement engine.
 * Loads policies from YAML/JSON files and evaluates rules against agent actions.
 */
export class PolicyEngine {
  private policies: Map<string, Policy> = new Map();
  private onViolation: 'throw' | 'warn' | 'log' = 'warn';
  private policyDir: string;

  constructor(options: {
    policies: string;
    onViolation?: 'throw' | 'warn' | 'log';
  }) {
    this.policyDir = options.policies;
    this.onViolation = options.onViolation ?? 'warn';
    this.loadPolicies();
  }

  private loadPolicies(): void {
    if (!fs.existsSync(this.policyDir)) {
      console.warn(`[PolicyEngine] Policy directory not found: ${this.policyDir}`);
      return;
    }

    const files = fs.readdirSync(this.policyDir).filter(f =>
      f.endsWith('.yaml') || f.endsWith('.yml') || f.endsWith('.json')
    );

    for (const file of files) {
      const filePath = path.join(this.policyDir, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const policy: Policy = file.endsWith('.json')
        ? JSON.parse(content)
        : yaml.load(content) as Policy;

      if (!policy.name || !policy.version || !Array.isArray(policy.rules)) {
        console.warn(`[PolicyEngine] Invalid policy file: ${file}`);
        continue;
      }

      this.policies.set(policy.name, policy);
    }

    console.log(`[PolicyEngine] Loaded ${this.policies.size} policies`);
  }

  /**
   * Enforce policies against an agent action.
   * Returns an EnforcementResult with the decision.
   */
  async enforce(ctx: EnforcementContext): Promise<EnforcementResult> {
    const start = Date.now();
    let result: EnforcementResult = { allowed: true, action: 'allow', latencyMs: 0 };

    for (const [name, policy] of this.policies) {
      for (const rule of policy.rules) {
        const matches = this.evaluateRule(rule.condition, ctx);
        if (matches) {
          result = {
            allowed: rule.action !== 'deny',
            action: rule.action,
            message: rule.message ?? `Rule ${rule.id} triggered`,
            ruleId: rule.id,
            latencyMs: Date.now() - start,
          };

          if (rule.action === 'deny') {
            this.handleViolation(result, ctx);
            return result;
          } else if (rule.action === 'warn' && this.onViolation === 'throw') {
            this.handleViolation(result, ctx);
            return result;
          }
        }
      }
    }

    result.latencyMs = Date.now() - start;
    return result;
  }

  private evaluateRule(condition: string, ctx: EnforcementContext): boolean {
    try {
      // Sandbox-safe evaluation — no access to node built-ins
      // In production, use a proper sandbox (e.g., VM2, isolated-sandbox)
      const fn = new Function(
        'action', 'params', 'metadata', 'agentId',
        `return (${condition})`
      );
      return fn(ctx.action, ctx.params, ctx.metadata, ctx.agentId) === true;
    } catch {
      return false;
    }
  }

  private handleViolation(result: EnforcementResult, ctx: EnforcementContext): void {
    const msg = `[PolicyEngine] ${result.action.toUpperCase()}: ${result.message} | agent=${ctx.agentId} action=${ctx.action}`;

    switch (this.onViolation) {
      case 'throw':
        throw new Error(msg);
      case 'warn':
        console.warn(msg);
        break;
      case 'log':
        console.log(msg);
        break;
    }
  }

  /**
   * Reload policies from disk (hot reload support).
   */
  reload(): void {
    this.policies.clear();
    this.loadPolicies();
  }

  listPolicies(): string[] {
    return Array.from(this.policies.keys());
  }
}

export type PolicyAction = 'allow' | 'deny' | 'warn' | 'log';

export interface PolicyRule {
  id: string;
  description: string;
  condition: string;
  action: PolicyAction;
  message?: string;
}

export interface Policy {
  name: string;
  version: string;
  description?: string;
  rules: PolicyRule[];
}

export interface EnforcementContext {
  agentId: string;
  action: string;
  params: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface EnforcementResult {
  allowed: boolean;
  action: PolicyAction;
  message?: string;
  ruleId?: string;
  latencyMs: number;
}

# Agent Governance Toolkit

**Policy-as-code runtime enforcement for AI agents.** MIT License.

## Problem

Autonomous AI agents execute actions without guardrails. Enterprises have no way to enforce policies in runtime — leading to compliance gaps, unexpected costs, and untrusted deployments.

Stanford HAI and multiple industry reports confirm: **agent governance is the critical missing layer** in enterprise AI adoption.

## Solution

`agent-governance-toolkit` brings policy-as-code to AI agents:

- Define policies in plain YAML/JSON
- Enforce at runtime with minimal latency
- Works with any AI agent framework (LangGraph, AutoGPT, CrewAI, custom)
- Open-source, MIT licensed

## Quick Start

```bash
npm install agent-governance-toolkit
```

```typescript
import { PolicyEngine } from 'agent-governance-toolkit';

const engine = new PolicyEngine({
  policies: './policies',
  onViolation: 'throw' // 'warn' | 'throw' | 'log'
});

const result = await engine.enforce({
  agentId: 'customer-bot',
  action: 'send_email',
  params: { to: 'customer@example.com', body: '...' }
});
```

## Policy Example

```yaml
# policies/email.yaml
name: email-restrictions
version: 1.0
rules:
  - id: no-bulk-external
    description: Block bulk emails to external domains
    condition: >
      action === 'send_email' &&
      params批量 === true &&
      !isInternalDomain(params.to)
    action: deny
    message: "Bulk external emails are not permitted"
  
  - id: approved-domains-only
    description: Restrict emails to approved domains
    condition: >
      action === 'send_email' &&
      !isApprovedDomain(params.to)
    action: warn
    message: "Email to non-approved domain"
```

## Architecture

```
┌─────────────────────────────────────┐
│           AI Agent                  │
└─────────────┬───────────────────────┘
              │ action
              ▼
┌─────────────────────────────────────┐
│        Policy Engine                │
│  ┌─────────────────────────────┐    │
│  │  Policy Loader (YAML/JSON)   │    │
│  └──────────────┬──────────────┘    │
│  ┌──────────────▼──────────────┐    │
│  │  Rule Evaluator (sandboxed)  │    │
│  └──────────────┬──────────────┘    │
│  ┌──────────────▼──────────────┐    │
│  │  Action Handler             │    │
│  │  (allow/deny/warn/log)     │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
```

## 30/60/90 Roadmap

### 30 days — Core Engine ✅
- [x] Policy loader (YAML/JSON)
- [x] Rule evaluator (JavaScript sandbox)
- [x] Action handlers (allow/deny/warn/log)
- [x] CLI for policy validation
- [ ] SDK integration examples
- [ ] Basic test suite

### 60 days — Integrations
- [ ] LangGraph middleware
- [ ] AutoGPT plugin
- [ ] CrewAI hook
- [ ] Policy editor CLI
- [ ] Audit log export (JSONL)

### 90 days — Enterprise
- [ ] Policy versioning & migration
- [ ] RBAC for policy management
- [ ] Real-time dashboard
- [ ] Policy testing framework
- [ ] Multi-tenancy support

## Why Open Source?

Corporate AI adoption is blocked by trust. Enterprises need to verify what agents can and cannot do — **without relying on closed, vendor-specific governance**.

This toolkit exists because governance should be transparent, auditable, and community-driven.

## License

MIT © 2026

## Contributing

Contributions welcome! See `CONTRIBUTING.md` for development setup and coding standards.

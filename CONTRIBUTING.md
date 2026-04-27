# Contributing to Agent Governance Toolkit

## Development Setup

```bash
git clone https://github.com/dnardelli91/agent-governance-toolkit.git
cd agent-governance-toolkit
npm install
npm run build
```

## Testing

```bash
npm test
```

## Policy File Format

Policies are YAML or JSON files with this structure:

```yaml
name: my-policy
version: 1.0.0
description: What this policy controls
rules:
  - id: unique-rule-id
    description: Human-readable description
    condition: "JavaScript expression evaluated at runtime"
    action: allow | deny | warn | log
    message: "Optional message shown when triggered"
```

### Condition Context

The condition expression has access to:
- `action` — the action name (string)
- `params` — action parameters (object)
- `metadata` — additional context (object)
- `agentId` — the calling agent ID (string)

### Built-in Helper Functions

Available in conditions:
- `isInternalDomain(email)` — check if domain is internal
- `isApprovedDomain(email)` — check against approved list
- `getDailySpend()` — current daily API spend
- `getDailyBudget()` — configured daily budget

## Pull Requests

1. Fork the repo
2. Create a feature branch (`feat/my-feature`)
3. Add tests for new behavior
4. Ensure `npm test` passes
5. Open a PR with description

## License

MIT — all contributions are MIT-licensed.

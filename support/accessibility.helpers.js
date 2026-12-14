const { expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const defaultWcagTags = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22a',
  'wcag22aa',
];

async function runAccessibilityAudit(page, tags = defaultWcagTags) {
  return new AxeBuilder({ page }).withTags(tags).analyze();
}

function formatAccessibilityViolations(violations) {
  return violations
    .map(({ id, impact, help, nodes }) => {
      const affectedNodes = nodes
        .slice(0, 5)
        .map((node) => `  - ${node.target.join(', ')}`)
        .join('\n');
      const remainingCount = nodes.length - 5;
      const remaining = remainingCount > 0 ? `\n  - and ${remainingCount} more` : '';
      return `${id} (${impact}): ${help} (${nodes.length} affected)\n${affectedNodes}${remaining}`;
    })
    .join('\n');
}

async function expectNoAccessibilityViolations(page, tags = defaultWcagTags) {
  const { violations } = await runAccessibilityAudit(page, tags);
  const report = formatAccessibilityViolations(violations);

  expect(violations, report || 'Accessibility violations found').toHaveLength(0);
}

module.exports = {
  defaultWcagTags,
  expectNoAccessibilityViolations,
  formatAccessibilityViolations,
  runAccessibilityAudit,
};

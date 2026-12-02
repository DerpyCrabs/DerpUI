import { describe, expect, test } from 'bun:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dir, '..');
const cssFiles = readdirSync(join(root, 'src')).filter((file) => file.endsWith('.css'));
const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

describe('@derpycrabs/ui invariants', () => {
  test('zero !important declarations across all package stylesheets', () => {
    for (const file of cssFiles) {
      const content = stripComments(readFileSync(join(root, 'src', file), 'utf8'));
      expect(content).not.toContain('!important');
    }
  });

  test('no broad tag selectors inside generic [role=dialog] or dialog containers', () => {
    for (const file of cssFiles) {
      const content = stripComments(readFileSync(join(root, 'src', file), 'utf8'));
      const selectors = content.replace(/\{[^}]*\}/g, '\n');
      expect(selectors).not.toMatch(/(^|[\s,+>~])(\[role=['"]dialog['"]\]|dialog\b)[^\n,]*\b(input|select|textarea)\b/m);
    }
  });

  test('all exported CSS, TS, and font files exist', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    for (const target of Object.values(pkg.exports) as string[]) {
      if (target.includes('*')) continue;
      expect(existsSync(join(root, target))).toBe(true);
    }
    for (const weight of ['Regular', 'Medium', 'SemiBold', 'Bold']) {
      expect(existsSync(join(root, 'assets/fonts', `Inter-${weight}.woff2`))).toBe(true);
    }
  });
});

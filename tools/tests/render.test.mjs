// spec-workflow v1.3.0
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const tool = resolve(dirname(fileURLToPath(import.meta.url)), '../render.mjs');
const BASE = [
  'WORKFLOW_PROJECT_NAME="Example App"',
  'WORKFLOW_MAIN_BRANCH=trunk',
  'WORKFLOW_AGENTS="claude codex"',
  'WORKFLOW_DEFAULT_AGENT=claude',
  'WORKFLOW_CONTEXT_FILES=AGENTS.md',
  'WORKFLOW_PRESET_ID=project-workflow',
  'WORKFLOW_DOC=docs/workflow.md',
];
const FORK = [
  'UPSTREAM_REMOTE=upstream',
  'UPSTREAM_BRANCH=main',
  'UPSTREAM_MIRROR=upstream-main',
  'UPSTREAM_COMMIT_URL=https://github.com/owner/repo/commit',
  'UPSTREAM_LEDGER=docs/upstream/ledger.md',
  "UPSTREAM_PROTECTED_PATHS='^(x/)'",
  "UPSTREAM_MIGRATION_PATHS='(migrations/)'",
];

function setup(t, fork, extra = []) {
  const dir = mkdtempSync(join(tmpdir(), 'spec-workflow render '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'target/.specify'), { recursive: true });
  mkdirSync(join(dir, 'src'));
  writeFileSync(join(dir, 'target/.specify/workflow.env'), [...BASE, `WORKFLOW_FORK=${fork}`, ...(fork ? FORK : []), ...extra].join('\n') + '\n');
  const src = (name, text) => {
    writeFileSync(join(dir, 'src', name), text);
    return join(dir, 'src', name);
  };
  const out = name => join(dir, 'target', name);
  const render = (...pairs) =>
    spawnSync('node', [tool, '--env', join(dir, 'target/.specify/workflow.env'), ...pairs], { encoding: 'utf8' });
  return { src, out, render };
}

test('substitutes workflow.env and derived values into new files', t => {
  const { src, out, render } = setup(t, true);
  const a = src('a.md', '# {{WORKFLOW_PROJECT_NAME}} on {{WORKFLOW_MAIN_BRANCH}}\nSkills: {{WORKFLOW_SKILL_DIRS}}\nRepo: {{UPSTREAM_REPO_SLUG}}\n');
  const result = render(a, out('docs/deep/a.md'));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(out('docs/deep/a.md'), 'utf8'), '# Example App on trunk\nSkills: .claude/skills, .agents/skills\nRepo: owner/repo\n');
});

test('WORKFLOW_DOC_TO_ROOT leads from the workflow document back to the repository root', t => {
  for (const [doc, expected] of [['docs/workflow.md', '..'], ['WORKFLOW.md', '.'], ['docs/dev/workflow.md', '../..']]) {
    const { src, out, render } = setup(t, false, [`WORKFLOW_DOC=${doc}`]);
    const a = src('a.md', '[c]({{WORKFLOW_DOC_TO_ROOT}}/.specify/memory/constitution.md)\n');
    const result = render(a, out('a.md'));
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(out('a.md'), 'utf8'), `[c](${expected}/.specify/memory/constitution.md)\n`, doc);
  }
});

test('an unknown placeholder writes nothing and names the key', t => {
  const { src, out, render } = setup(t, false);
  const good = src('good.md', '{{WORKFLOW_DOC}}\n');
  const bad = src('bad.md', '{{WORKFLOW_DOC}} {{NOT_A_KEY}}\n');
  const result = render(good, out('good.md'), bad, out('bad.md'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /unknown placeholder \{\{NOT_A_KEY\}\} in .*bad\.md/);
  assert.equal(existsSync(out('good.md')), false);
  assert.equal(existsSync(out('bad.md')), false);
});

test('fork-only and standalone-only blocks follow WORKFLOW_FORK', t => {
  const text = 'common\n<!-- IF FORK -->\nfork part\n<!-- END IF FORK -->\n<!-- IF STANDALONE -->\nstandalone part\n<!-- END IF STANDALONE -->\nend\n';
  for (const fork of [true, false]) {
    const { src, out, render } = setup(t, fork);
    const result = render(src('c.md', text), out('c.md'));
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(out('c.md'), 'utf8'), fork ? 'common\nfork part\nend\n' : 'common\nstandalone part\nend\n');
  }
});

test('fork values are unknown placeholders in a standalone project', t => {
  const { src, out, render } = setup(t, false);
  const result = render(src('d.md', '{{UPSTREAM_LEDGER}}\n'), out('d.md'));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /unknown placeholder \{\{UPSTREAM_LEDGER\}\}/);
});

test('reports how many PROJECT markers remain for people to fill', t => {
  const { src, out, render } = setup(t, false);
  const result = render(src('e.md', '<!-- PROJECT: stack -->\ntext\n<!-- PROJECT: gates -->\n'), out('e.md'));
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /e\.md \(PROJECT markers to fill: 2\)/);
});

test('usage errors exit 2', t => {
  const { src, out } = setup(t, false);
  const a = src('f.md', 'x\n');
  for (const args of [[a, out('f.md')], ['--env'], ['--env', 'missing/.specify/workflow.env', a]]) {
    assert.equal(spawnSync('node', [tool, ...args], { encoding: 'utf8' }).status, 2, args.join(' '));
  }
});

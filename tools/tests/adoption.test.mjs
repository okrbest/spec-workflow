// Exercise the documented adoption flow with the real, locally installed Specify CLI.
// No network, global installs, or changes to existing projects.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { AGENT_SKILL_DIRS } from '../../scripts/lib/workflow-env.mjs';

const source = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const cli = spawnSync('specify', ['--version'], { encoding: 'utf8' });
assert.ifError(cli.error);
assert.equal(cli.status, 0, cli.stderr);
assert.match(cli.stdout, /specify 1\.4\.5\b/, 'Install the documented CLI version before this integration test');

for (const fork of [false, true]) for (const defaultAgent of Object.keys(AGENT_SKILL_DIRS)) {
  test(`real CLI adoption: ${fork ? 'fork' : 'standalone'}, default ${defaultAgent}, all three agents`, t => {
    const temp = mkdtempSync(join(tmpdir(), 'spec-workflow adoption '));
    t.after(() => rmSync(temp, { recursive: true, force: true }));
    const scaffold = join(temp, 'scaffold');
    const target = join(temp, 'target');
    mkdirSync(scaffold);
    mkdirSync(join(target, '.specify'), { recursive: true });
    // Nested node:test processes must emit their own TAP, not inherit the parent's binary reporter.
    const childEnv = { ...process.env };
    delete childEnv.NODE_TEST_CONTEXT;
    const run = (cwd, command, args) => {
      const r = spawnSync(command, args, { cwd, env: childEnv, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
      assert.ifError(r.error);
      assert.equal(r.status, 0, `${command} ${args.join(' ')}\n${r.stdout}\n${r.stderr}`);
      return r.stdout;
    };
    const write = (path, text) => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    };
    let config = readFileSync(join(source, 'templates/workflow.env'), 'utf8');
    for (const [key, value] of Object.entries({
      WORKFLOW_AGENTS: 'claude codex cursor-agent', WORKFLOW_DEFAULT_AGENT: defaultAgent,
      WORKFLOW_FORK: String(fork), WORKFLOW_CONTEXT_FILES: 'AGENTS.md CLAUDE.md',
    })) config = config.replace(new RegExp(`^${key}=.*$`, 'm'), `${key}="${value}"`);
    write(join(target, '.specify/workflow.env'), config);
    const render = (template, destination, fill = false) => {
      run(target, 'node', [join(source, 'tools/render.mjs'), '--env', join(target, '.specify/workflow.env'),
        join(source, 'templates', template), destination]);
      if (fill) write(destination, readFileSync(destination, 'utf8').replace(/<!-- PROJECT:[\s\S]*?-->/g,
        '검증용 프로젝트: Node 테스트를 실행하고 결과를 기록한다.'));
    };
    run(scaffold, 'git', ['init', '-q', '-b', 'main']);
    run(scaffold, 'specify', ['init', '--here', '--force', '--non-interactive', '--integration', defaultAgent,
      '--script', 'sh', '--ignore-agent-tools']);
    for (const agent of Object.keys(AGENT_SKILL_DIRS).filter(a => a !== defaultAgent)) {
      run(scaffold, 'specify', ['integration', 'install', agent, ...(agent === 'codex' ? ['--integration-options=--skills'] : [])]);
    }
    const preset = join(temp, 'preset');
    for (const file of ['preset.yml', 'commands/project.md', 'commands/implementation.md', 'templates/plan.md', 'templates/tasks.md']) {
      render(`preset/project-workflow/${file}`, join(preset, file));
    }
    run(scaffold, 'specify', ['preset', 'add', '--dev', preset]);
    run(scaffold, 'specify', ['extension', 'add', 'agent-context']);
    const overlay = join(temp, 'project-converge.yml');
    cpSync(join(source, 'templates/overlay/converge.yml'), overlay);
    run(scaffold, 'specify', ['workflow', 'overlay', 'add', overlay]);
    cpSync(join(scaffold, '.specify'), join(target, '.specify'), { recursive: true });
    for (const dir of Object.values(AGENT_SKILL_DIRS)) cpSync(join(scaffold, dir), join(target, dir), { recursive: true });
    cpSync(join(source, 'scripts'), join(target, '.specify/scripts'), { recursive: true });
    for (const [template, destination] of [
      ['constitution.md', '.specify/memory/constitution.md'],
      ['implementation-discipline.md', '.specify/implementation-discipline.md'],
      ['workflow-doc.md', 'spec-docs/workflow.md'], ['ci/workflow-check.yml', '.github/workflows/workflow-check.yml'],
      ['agents-block.md', 'AGENTS.md'], ['agents-block.md', 'CLAUDE.md'],
    ]) render(template, join(target, destination), true);
    write(join(target, '.gitignore'), readFileSync(join(source, 'templates/gitignore.fragment'), 'utf8'));
    const context = join(target, '.specify/extensions/agent-context/agent-context-config.yml');
    write(context, readFileSync(context, 'utf8').replace(/^context_files:.*$/m, 'context_files:\n  - AGENTS.md\n  - CLAUDE.md'));
    write(join(target, 'specs/001-adopt-workflow/plan.md'), '# Adoption\n\n## Technical Context\n\nNode.js 22\n');
    run(target, 'git', ['init', '-q', '-b', '001-adopt-workflow']);
    run(target, 'bash', ['.specify/extensions/agent-context/scripts/bash/update-agent-context.sh', 'specs/001-adopt-workflow/plan.md']);
    if (fork) {
      render('fork/upstream-policy.md', join(target, '.specify/upstream-policy.md'), true);
      for (const dir of Object.values(AGENT_SKILL_DIRS)) render('fork/speckit-sync/SKILL.md', join(target, dir, 'speckit-sync/SKILL.md'), true);
    }
    // Adoption must remain portable after the temporary scaffold/preset sources disappear.
    rmSync(scaffold, { recursive: true });
    rmSync(preset, { recursive: true });
    const output = run(target, 'bash', ['.specify/scripts/bash/upgrade-integrations.sh']);
    assert.match(output, new RegExp(`Workflow wiring OK: 3 integrations × ${fork ? 11 : 10} skills`));
    const status = JSON.parse(run(target, 'specify', ['integration', 'status', '--json']));
    assert.equal(status.status, 'ok');
    assert.equal(status.default_integration, defaultAgent);
    assert.deepEqual([...status.installed_integrations].sort(), Object.keys(AGENT_SKILL_DIRS).sort());
    for (const key of ['missing_managed_files', 'modified_managed_files', 'invalid_manifest_paths', 'unchecked_manifests']) {
      assert.equal(status[key], 0, key);
    }
    assert.match(run(target, 'specify', ['workflow', 'resolve', 'speckit']), /project:project-converge/);
    if (fork && defaultAgent === 'claude') {
      for (const suite of ['workflow-wiring', 'upgrade-integrations', 'agent-setup']) {
        // Ask for TAP: Node 22 prints it when stdout is not a terminal, Node 24 prints the spec reporter there.
        const result = run(target, 'node', ['--test-reporter=tap', `.specify/scripts/tests/${suite}.test.mjs`]);
        assert.match(result, /^# fail 0$/m);
        assert.match(result, /^# skipped 0$/m);
        t.diagnostic(`${suite}: ${result.match(/^# tests \d+/m)[0]}; ${result.match(/^# pass \d+/m)[0]}`);
      }
    }
  });
}

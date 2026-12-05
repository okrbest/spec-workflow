#!/usr/bin/env node
// spec-workflow v1.5.0
// Renders spec-workflow templates into a target repository at adoption time.
//
//   node tools/render.mjs --env <target>/.specify/workflow.env <template> <destination> [<template> <destination> ...]
//
// {{KEY}} becomes the workflow.env value (plus a few derived values). <!-- IF FORK --> / <!-- IF STANDALONE -->
// blocks are kept or dropped by WORKFLOW_FORK. <!-- PROJECT: ... --> markers are left for people to fill and counted.
// Nothing is written unless every template renders; an unknown placeholder names the key and exits 1.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, posix, resolve } from 'node:path';
import { agentsOf, isFork, readWorkflowEnv, skillDirOf } from '../scripts/lib/workflow-env.mjs';

const USAGE = 'Usage: node tools/render.mjs --env <target>/.specify/workflow.env <template> <destination> [...]';

function usage(message) {
  if (message) console.error(message);
  console.error(USAGE);
  process.exit(2);
}

const args = process.argv.slice(2);
if (args[0] !== '--env' || args.length < 4 || (args.length - 2) % 2 !== 0) usage();
const envPath = resolve(args[1]);
if (!envPath.endsWith('/.specify/workflow.env')) usage('the --env path must end with .specify/workflow.env');

let env;
try {
  env = readWorkflowEnv(resolve(envPath, '../..'));
} catch (error) {
  usage(error.message);
}
const fork = isFork(env);
const values = {
  ...env,
  WORKFLOW_SKILL_DIRS: agentsOf(env).map(skillDirOf).join(', '),
  // Relative path from the workflow document's folder back to the repository root, for links into .specify/.
  WORKFLOW_DOC_TO_ROOT: posix.relative(posix.dirname(env.WORKFLOW_DOC), '.') || '.',
};
if (fork) {
  // https://host/owner/repo/commit or https://host/group/repo/-/commit → owner/repo
  values.UPSTREAM_REPO_SLUG = env.UPSTREAM_COMMIT_URL.replace(/^[a-z]+:\/\/[^/]+\//, '').replace(/(\/-)?\/commit\/?$/, '');
} else {
  for (const key of Object.keys(values)) if (key.startsWith('UPSTREAM_')) delete values[key];
}

const keep = { FORK: fork, STANDALONE: !fork };
function renderText(text, source) {
  const kept = text.replace(/<!-- IF (FORK|STANDALONE) -->\n([\s\S]*?)<!-- END IF \1 -->\n/g, (_, kind, body) => (keep[kind] ? body : ''));
  const unknown = [];
  const rendered = kept.replace(/\{\{([A-Z][A-Z0-9_]*)\}\}/g, (match, key) => {
    if (!(key in values)) {
      unknown.push(`unknown placeholder {{${key}}} in ${source}`);
      return match;
    }
    return values[key];
  });
  return { rendered, unknown };
}

const outputs = [];
const errors = [];
for (let i = 2; i < args.length; i += 2) {
  const source = resolve(args[i]);
  const destination = resolve(args[i + 1]);
  const { rendered, unknown } = renderText(readFileSync(source, 'utf8'), source);
  errors.push(...unknown);
  outputs.push({ destination, rendered });
}
if (errors.length) {
  console.error([...new Set(errors)].join('\n'));
  console.error('Nothing was written.');
  process.exit(1);
}
for (const { destination, rendered } of outputs) {
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, rendered);
  const markers = (rendered.match(/<!-- PROJECT:/g) ?? []).length;
  console.log(`rendered ${destination} (PROJECT markers to fill: ${markers})`);
}

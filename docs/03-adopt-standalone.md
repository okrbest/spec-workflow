# 03. 독자 프로젝트 도입

기본 모듈을 설치하는 절차다. 포크 프로젝트도 여기서 시작한다. 포크는 2단계에서 포크 값까지 채우고,
11단계 뒤에 [04의 1~5절](04-adopt-fork.md#도입-순서)을 진행한 다음 12단계로 돌아온다.
명령은 `$TARGET`(도입할 저장소의 루트)에서 실행한다. `$SPEC_WORKFLOW`는 이 표준 저장소를 clone한 위치다([01](01-concepts.md#대상-저장소는-자립한다)).

도입 자체도 워크플로의 규칙을 따른다. 작업 브랜치에서 진행하고, 결과를 `specs/001-adopt-workflow/`에 기록하며,
끝나면 기본 브랜치에 선형으로 반영한다. spec-kit 명령은 설치가 끝난 뒤부터 쓸 수 있으므로, 도입 명세는 손으로 짧게 쓴다.

## 셸이 바뀌어도 이어서 진행한다

코딩 에이전트는 명령마다 새 셸을 여는 경우가 많다. 그래서 1단계에서 도입 상태 파일 `.git/spec-workflow-adopt.env`를 만들고,
`SPEC_WORKFLOW`와 임시 디렉터리 경로를 거기에 기록한다. 이 파일은 `.specify/workflow.env`도 함께 읽는다.
2단계부터 모든 블록은 다음 줄로 시작하므로, 블록을 따로 실행해도 같은 값을 쓴다.

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
```

상태 파일은 `.git/` 안에 있으므로 커밋되지 않는다. 13단계에서 지운다.

## 0. 준비한다

개발자마다 [00 환경 준비](00-prerequisites.md)를 진행한다. Git·Node·uv·specify CLI 설치 명령과 에이전트별 Superpowers 설치 방법을 그 문서에 모았다.
기본 프로필은 `WORKFLOW_AGENTS="claude codex cursor-agent"`, `WORKFLOW_CONTEXT_FILES="AGENTS.md CLAUDE.md"`다.
CLI·앱·플러그인 버전과 실제 발견한 스킬을 도입 명세에 기록한다. 스킬을 못 읽으면 설치 완료로 표시하지 않는다.

## 1. 작업 브랜치와 상태 파일을 만든다

```bash
cd "$TARGET"
git status --porcelain          # 비어 있어야 한다. 남은 작업은 먼저 사용자와 정리한다
test ! -e .specify || echo 'STOP: .specify already exists'   # 아무것도 출력하지 않아야 한다
git switch -c 001-adopt-workflow
STATE="$(git rev-parse --git-dir)/spec-workflow-adopt.env"
printf 'SPEC_WORKFLOW=%q\n' "$SPEC_WORKFLOW" > "$STATE"
printf 'if [ -f .specify/workflow.env ]; then source .specify/workflow.env; fi\n' >> "$STATE"
```

`.specify/`가 이미 있으면 그 저장소는 spec-kit을 쓰고 있다. 이 문서를 그대로 따르면 4단계가 기존 설정과 constitution을 덮어쓰므로 여기서 멈춘다.
그런 저장소는 [10 기존 프로젝트 적용](10-adopt-existing.md)를 따른다.

## 2. 설정 파일을 만든다

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
mkdir -p .specify
cp "$SPEC_WORKFLOW/templates/workflow.env" .specify/workflow.env
```

[02 프로젝트 프로필](02-project-profile.md)의 값으로 `.specify/workflow.env`를 채운다. 독자 프로젝트는 `WORKFLOW_FORK="false"`로 두고
`UPSTREAM_*` 줄은 지우거나 그대로 둔다(읽지 않는다). 포크 프로젝트는 `WORKFLOW_FORK="true"`로 바꾸고 `UPSTREAM_*` 값도 모두 채운다.
6단계의 렌더링이 이 값으로 포크 구간을 남기거나 지우기 때문이다. 다 채우면 Node와 bash가 같은 값을 읽는지 확인한다.

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
node --input-type=module -e "
  const m = await import('$SPEC_WORKFLOW/scripts/lib/workflow-env.mjs');
  const env = m.readWorkflowEnv('.');
  console.log('agents:', m.agentsOf(env).join(' '), '| fork:', m.isFork(env));"
echo "bash: $WORKFLOW_AGENTS / $WORKFLOW_DEFAULT_AGENT"
```

## 3. 임시 디렉터리에서 스캐폴딩을 만든다

저장소에서 바로 `specify init --force`를 실행하지 않는다. 기존 파일을 덮어쓸 수 있기 때문이다. 임시 디렉터리에서 만들고 결과만 가져온다.

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
SCAFFOLD=$(mktemp -d) && PRESET=$(mktemp -d) && OVERLAY=$(mktemp -d) && BLOCK=$(mktemp -d)
printf 'SCAFFOLD=%q\nPRESET=%q\nOVERLAY=%q\nBLOCK=%q\n' "$SCAFFOLD" "$PRESET" "$OVERLAY" "$BLOCK" \
  >> "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
git -C "$SCAFFOLD" init -q

# preset 원본을 이 프로젝트 값으로 렌더링한다
P="$SPEC_WORKFLOW/templates/preset/project-workflow"
node "$SPEC_WORKFLOW/tools/render.mjs" --env .specify/workflow.env \
  "$P/preset.yml" "$PRESET/preset.yml" \
  "$P/commands/project.md" "$PRESET/commands/project.md" \
  "$P/commands/implementation.md" "$PRESET/commands/implementation.md" \
  "$P/templates/plan.md" "$PRESET/templates/plan.md" \
  "$P/templates/tasks.md" "$PRESET/templates/tasks.md"
cp "$SPEC_WORKFLOW/templates/overlay/converge.yml" "$OVERLAY/project-converge.yml"

(
  cd "$SCAFFOLD"
  specify init --here --force --non-interactive --integration "$WORKFLOW_DEFAULT_AGENT" --script sh --ignore-agent-tools
  for agent in $WORKFLOW_AGENTS; do
    [ "$agent" = "$WORKFLOW_DEFAULT_AGENT" ] && continue
    if [ "$agent" = codex ]; then specify integration install codex --integration-options=--skills
    else specify integration install "$agent"; fi
  done
  specify preset add --dev "$PRESET"
  specify extension add agent-context
  specify workflow overlay add "$OVERLAY/project-converge.yml"
)
```

이 단계에서는 preset이 기본 통합에만 합성된다. 나머지 통합은 12단계의 업그레이드 스크립트가 합성한다.

## 4. 스캐폴딩을 가져온다

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
cp -a "$SCAFFOLD/.specify/." .specify/
for agent in $WORKFLOW_AGENTS; do
  case $agent in claude) dir=.claude/skills ;; codex) dir=.agents/skills ;; cursor-agent) dir=.cursor/skills ;; esac
  mkdir -p "$dir" && cp -a "$SCAFFOLD/$dir"/speckit-* "$dir"/
done
```

## 5. 검사·도구·테스트를 복사한다

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
S="$SPEC_WORKFLOW/scripts"
mkdir -p .specify/scripts/lib .specify/scripts/bash .specify/scripts/tests
cp "$S/lib/workflow-env.mjs" .specify/scripts/lib/
cp "$S/check-workflow-wiring.mjs" "$S/check-agent-setup.mjs" .specify/scripts/
cp "$S/bash/upgrade-integrations.sh" .specify/scripts/bash/
cp "$S/tests/fixture.mjs" "$S/tests/workflow-env.test.mjs" "$S/tests/workflow-wiring.test.mjs" \
  "$S/tests/upgrade-integrations.test.mjs" "$S/tests/agent-setup.test.mjs" .specify/scripts/tests/
chmod +x .specify/scripts/bash/upgrade-integrations.sh
```

UI 디자인 스킬을 함께 쓰는 저장소는 `check-ui-skills.mjs`와 `tests/ui-skills.test.mjs`도 복사한다.
복사 명령과 문맥 파일에 넣을 규칙은 [13 UI 디자인 스킬 결합](13-ui-design-workflow.md#프로젝트-지침에-연결한다)에 있다.

포크 프로젝트는 [04의 3절](04-adopt-fork.md#3-도구와-규칙-문서를-넣는다)에서 동기화 도구와 그 테스트를 더 복사한다.

## 6. 규칙 문서를 렌더링한다

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
T="$SPEC_WORKFLOW/templates"
node "$SPEC_WORKFLOW/tools/render.mjs" --env .specify/workflow.env \
  "$T/constitution.md" .specify/memory/constitution.md \
  "$T/implementation-discipline.md" .specify/implementation-discipline.md \
  "$T/workflow-doc.md" "$WORKFLOW_DOC" \
  "$T/ci/workflow-check.yml" .github/workflows/workflow-check.yml \
  "$T/agents-block.md" "$BLOCK/agents-block.md"
```

출력에는 파일마다 사람이 채워야 할 `PROJECT` 표지의 개수가 나온다. 9단계에서 채운다.
`.specify/memory/constitution.md`는 spec-kit이 만든 빈 constitution 템플릿을 대체한다.

## 7. 에이전트 문맥 파일을 연결한다

`WORKFLOW_CONTEXT_FILES`의 파일마다 `$BLOCK/agents-block.md`의 내용을 넣는다.

- 파일이 이미 있으면 첫 제목 아래에 넣는다. 기존 지침은 지우거나 바꾸지 않는다.
- 파일이 없으면 제목 한 줄을 쓰고 그 아래에 넣는다.
- frontmatter가 있는 파일(예: Cursor의 `.cursor/rules/*.mdc`)은 frontmatter가 끝난 뒤에 넣는다. 아래 반복문은 이 경우를 다루지 않으므로 손으로 넣는다.
  블록의 링크는 저장소 루트 기준이므로, 하위 디렉터리의 파일에 넣으면 링크를 그 파일 기준 상대 경로로 고친다.
  Cursor는 `AGENTS.md`도 읽으므로 보통은 `AGENTS.md` 하나로 충분하다.

Claude에는 `CLAUDE.md`를 명시적으로 연결한다. 최신 버전의 `AGENTS.md` 직접 읽기는 버전·설정과 상위 `CLAUDE.md` 존재 여부에 따라 달라진다.
기본값처럼 두 문맥 파일을 관리하거나, `WORKFLOW_CONTEXT_FILES="AGENTS.md"`로 두고 기존 `CLAUDE.md`에 `@AGENTS.md` 한 줄을 추가한다.
기존 Claude 지침은 유지한다. [Claude 공식 문서](https://code.claude.com/docs/en/memory#share-one-file-with-other-coding-tools)를 따른다.

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
for file in $WORKFLOW_CONTEXT_FILES; do
  if [ -f "$file" ]; then
    { head -n 1 "$file"; echo; cat "$BLOCK/agents-block.md"; tail -n +2 "$file"; } > "$file.new" && mv "$file.new" "$file"
  else
    { echo "# $WORKFLOW_PROJECT_NAME Agent Instructions"; echo; cat "$BLOCK/agents-block.md"; } > "$file"
  fi
done
```

agent-context가 같은 파일을 관리하게 한다. 파일이 하나면 `context_file`을, 여럿이면 `context_files` 목록을 쓴다.

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
CFG=.specify/extensions/agent-context/agent-context-config.yml
set -- $WORKFLOW_CONTEXT_FILES
if [ $# -eq 1 ]; then
  sed -i "s|^context_file: .*|context_file: $1|" "$CFG"
else
  sed -i "s|^context_files: .*|context_files:|" "$CFG"
  for f in "$@"; do sed -i "/^context_files:/a\\  - $f" "$CFG"; done
fi
```

이 블록의 `sed -i`와 한 줄 `a\`는 GNU sed 문법이다. macOS에서는 GNU sed(`gsed`)를 쓰거나 설정 파일을 직접 고친다.

## 8. 무시 규칙과 커밋 훅을 맞춘다

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
cat "$SPEC_WORKFLOW/templates/gitignore.fragment" >> .gitignore
```

다음 두 가지를 프로젝트에서 확인한다.

1. **에이전트 디렉터리가 통째로 무시되는가.** `git check-ignore -v .claude/skills/speckit-plan/SKILL.md`처럼 확인한다.
   무시된다면 `speckit-*`만 다시 포함한다. 예를 들어 `.claude/`를 통째로 무시한다면:

   ```gitignore
   !/.claude/
   /.claude/*
   !/.claude/skills/
   /.claude/skills/*
   !/.claude/skills/speckit-*/
   ```

2. **커밋 훅·포매터가 spec-kit 관리 파일을 고치는가.** lint-staged, pre-commit, 라이선스 헤더 도구, 포매터를 확인한다.
   관리 파일이 바뀌면 manifest 해시가 어긋나서 구성 검사가 실패한다. 해당 도구의 ignore에 `.specify/`를 넣고,
   그 보호 장치가 사라지지 않게 `WORKFLOW_EXTRA_CHECKS`에 적는다. 예: `".prettierignore|.specify/"`.
   생성 파일과 preset 조각이 문서 lint(markdownlint 등)에 걸리면 `.specify/templates/`, `.specify/presets/`, `.specify/extensions/`,
   에이전트의 `speckit-*` 디렉터리를 그 도구의 ignore에 넣는다.

## 9. PROJECT 표지를 채운다

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
grep -rn '<!-- PROJECT:' .specify/memory/constitution.md .specify/implementation-discipline.md "$WORKFLOW_DOC" $WORKFLOW_CONTEXT_FILES
```

표지마다 프로필의 값으로 문장을 쓰고 표지를 지운다. 쓸 내용이 없으면 표지만 지운다. 날짜 표지는 도입일로 채운다.

## 10. 도입 명세를 기록한다

`specs/001-adopt-workflow/`에 짧게 쓴다. spec-kit 명령은 아직 쓰지 않는다.

- `spec.md`: 도입 목적, 프로필 요약, 성공 기준(구성 검사 통과, 테스트 통과, 모든 통합 합성)
- constitution: 설치 템플릿은 초안이다. 설치 후 `speckit-constitution`으로 프로젝트의 코딩·아키텍처·품질 원칙을 확정한다
- `plan.md`: 프로필에서 정한 값과 판단, 고친 기존 파일 목록
- `tasks.md`: 이 문서의 단계 목록
- `verification.md`: 12단계의 실행 결과

그다음 문맥 파일에 현재 plan을 연결한다.

```bash
bash .specify/extensions/agent-context/scripts/bash/update-agent-context.sh specs/001-adopt-workflow/plan.md
```

## 11. 임시 디렉터리를 지운다

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
for d in "$SCAFFOLD" "$PRESET" "$OVERLAY" "$BLOCK"; do
  [ -n "$d" ] && [ -d "$d" ] && rm -rf -- "$d"
done
```

상태 파일은 남긴다. 포크 프로젝트의 04 절차가 `SPEC_WORKFLOW`를 다시 쓴다.

## 12. 모든 통합을 합성하고 확인한다

```bash
bash .specify/scripts/bash/upgrade-integrations.sh
```

스크립트는 기본 통합이 아닌 통합마다 잠시 기본으로 바꿔서 preset을 합성하고, 기본 통합을 되돌린 뒤 구성 검사를 실행한다.
마지막 줄이 `Workflow wiring OK: <N> integrations × <M> skills (standalone)`이면 된다(포크는 `(fork)`). 이어서 다음을 확인한다.

```bash
node .specify/scripts/tests/workflow-env.test.mjs
node .specify/scripts/tests/workflow-wiring.test.mjs
node .specify/scripts/tests/upgrade-integrations.test.mjs
node .specify/scripts/tests/agent-setup.test.mjs
specify integration status --json          # status ok, 수정·누락 0
specify workflow resolve speckit           # converge: project:project-converge
```

`git status`에는 `.specify/`, 에이전트의 `speckit-*`, 문맥 파일, 운영 문서, CI 파일, `.gitignore`, `specs/001-adopt-workflow/`만 보여야 한다.
포크는 ledger도 보인다. 개인 설정(`.claude/settings.local.json` 등)이 보이면 무시 규칙을 고친다.

구성 검사 후 `node .specify/scripts/check-agent-setup.mjs`로 앱별 [적용 상태](12-agent-setup.md)를 확인하고,
[11 설치 후 동작 확인](11-smoke-test.md)으로 실제 스킬 연결을 확인한다.

## 13. 커밋하고 선형으로 반영한다

결과를 `verification.md`에 적고 커밋한 뒤, 사용자 확인을 받아 기본 브랜치에 선형으로 반영한다. 마지막으로 상태 파일을 지운다.

```bash
source .specify/workflow.env
git switch "$WORKFLOW_MAIN_BRANCH"
git merge --ff-only 001-adopt-workflow
rm -f -- "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
```

이후 작업은 [06 일상 개발 흐름](06-daily-workflow.md)을 따른다.

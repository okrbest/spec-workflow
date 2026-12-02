# 12. 에이전트별 설치와 적용 상태 확인

워크플로는 두 곳에 설치된다. 저장소에는 spec-kit 스킬과 규칙이 커밋되어 있고, Superpowers는 개발자마다 쓰는 앱에 따로 설치한다.
그래서 저장소를 받은 사람은 누구나 자신의 환경에서 이 문서의 절차로 적용 상태를 확인한다.
앱의 메뉴와 명령은 판마다 달라질 수 있다. 여기 적힌 명령이 없으면 각 앱의 공식 안내를 따른다.

프론트엔드용 선택 스킬 `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`의 설치와 실제 로드 확인은
[13 UI 디자인 스킬 결합](13-ui-design-workflow.md#설치하고-읽히는지-확인한다)을 따른다. 아래 상태 확인 스크립트는 이 세 스킬을 검사하지 않는다.
세 스킬의 설치 여부와 개인 사본·프로젝트 사본의 판 차이는 `check-ui-skills.mjs`가 따로 확인한다.

| 구성 | 설치되는 곳 | 누가 설치하나 | 확인 방법 |
|---|---|---|---|
| specify CLI | 개발자 환경 | 도입·업그레이드를 하는 사람 | `specify --version` |
| spec-kit 스킬 | 저장소의 `.claude/skills`, `.agents/skills`, `.cursor/skills` | 도입한 사람이 커밋한다. 다른 사람은 받기만 한다 | 구성 검사, 상태 확인 스크립트 |
| Superpowers 플러그인 | 앱마다 개인 환경 | 개발자 각자 | 상태 확인 스크립트, 새 세션 |

## 1. 상태를 한 번에 확인한다

도입한 저장소에서는 다음을 실행한다.

```bash
node .specify/scripts/check-agent-setup.mjs
```

도입하기 전이라면 대상 저장소에서 표준의 사본을 실행한다. 이때는 개인 환경만 확인한다.

```bash
node "$SPEC_WORKFLOW/scripts/check-agent-setup.mjs"
```

출력은 한 줄에 `대상 / 항목 / 상태 / 설명` 순서다.

```text
specify       cli          ok       1.4.5 (scaffold 1.4.5)
claude        spec-kit     ok       11/11 skills in .claude/skills
claude        superpowers  ok       superpowers@claude-plugins-official 7.0.2
codex         spec-kit     ok       11/11 skills in .agents/skills
codex         superpowers  missing  not in `codex plugin list`; in Codex run /plugins, search superpowers and choose Install Plugin
cursor-agent  spec-kit     ok       11/11 skills in .cursor/skills
cursor-agent  superpowers  check    plugin files found (6.1.1); confirm it is enabled in a new Agent chat
```

| 상태 | 뜻 | 할 일 |
|---|---|---|
| `ok` | 설치를 확인했다 | 3절의 새 세션 확인으로 넘어간다 |
| `missing` | 없거나 꺼져 있다. 종료 코드가 1이다 | 설명의 설치 방법이나 2절을 따른다 |
| `check` | 이 스크립트로는 판정할 수 없다 | 앱 안에서 직접 확인한다 |

쓰지 않는 앱은 `--agents`로 뺀다. 이름은 `.specify/workflow.env`의 `WORKFLOW_AGENTS`와 같다.

```bash
node .specify/scripts/check-agent-setup.mjs --agents claude,codex
```

항목별 판정 기준은 다음과 같다.

| 항목 | 기준 |
|---|---|
| `specify cli` | `specify --version`을 저장소의 스캐폴딩 판(`.specify/integration.json`)과 비교한다. 도입 전에는 표준의 기준 판과 비교한다. 없거나 다르면 `check`다 |
| `spec-kit` | 에이전트의 스킬 디렉터리에 `speckit-*` 스킬이 모두 있는지 본다. 독자 프로젝트는 10개, 포크는 11개다 |
| `claude superpowers` | `claude plugin list --json`에서 켜져 있고 사용자 범위이거나 이 저장소에 설치한 항목을 찾는다 |
| `codex superpowers` | `codex plugin list --json`의 설치 목록에서 켜진 항목을 찾는다 |
| `cursor-agent superpowers` | Cursor에는 플러그인 목록 명령이 없다. 내려받은 파일이 있는지만 알려 주고 항상 `check`로 둔다 |

이 스크립트는 파일과 목록만 본다. 스킬의 합성 내용과 규칙 연결은 [구성 검사](07-verification.md)가 확인하고,
에이전트가 스킬을 실제로 읽는지는 3절에서 확인한다.

## 2. 도구별로 설치한다

`/plugin`, `/plugins`, `/add-plugin`은 앱의 대화창에 입력한다. Bash 명령이 아니다.

### specify CLI

```bash
uv tool install --python 3.12 specify-cli --from git+https://github.com/github/spec-kit.git@v1.4.5
specify --version
```

저장소의 spec-kit 스킬은 CLI 없이 실행된다. CLI는 도입과 업그레이드에 필요하다. 판이 다르면 [08 업그레이드](08-upgrade.md)를 먼저 읽는다.

### 저장소의 spec-kit 스킬

스킬은 저장소에 커밋되어 있으므로 저장소를 받으면 세 앱이 각자의 디렉터리에서 읽는다. 따로 설치하지 않는다.
`spec-kit` 항목이 `missing`이면 받은 브랜치에 스킬이 없거나 무시 규칙에 걸린 것이다.
새로 도입할 때는 [03](03-adopt-standalone.md)을, 일부 통합만 빠졌을 때는 [09](09-troubleshooting.md#도입과-구성)를 따른다.

| 앱 | 문맥 진입점 | 스킬 위치 | 스킬을 부르는 방법 |
|---|---|---|---|
| Claude Code | `CLAUDE.md` 또는 그 파일의 명시적 import | `.claude/skills/speckit-*` | `/speckit-specify` |
| Codex | `AGENTS.md` | `.agents/skills/speckit-*` | `$speckit-specify` |
| Cursor | `AGENTS.md` 또는 항상 적용하는 rule | `.cursor/skills/speckit-*` | `/speckit-specify` |

### Claude Code에 Superpowers를 설치한다

1. 대상 저장소에서 `claude`를 실행한다.
2. 대화창에 `/plugin install superpowers@claude-plugins-official`을 입력한다.
3. 세션을 새로 열고 상태를 확인한다.

```bash
claude plugin list --json | grep -A4 '"superpowers@'
```

`"enabled": true`이고 `"scope": "user"`이거나 `projectPath`가 이 저장소여야 한다. 다른 저장소에만 설치한 플러그인은 여기서 읽히지 않는다.

### Codex에 Superpowers를 설치한다

1. 대상 저장소에서 `codex`를 실행한다.
2. 대화창에 `/plugins`를 입력하고 `superpowers`를 검색한다.
3. `Install Plugin`을 선택하고 세션을 새로 연다.

데스크톱 앱에서는 사이드바의 Plugins에서 Superpowers를 찾아 설치한다. 터미널 명령으로 설치할 때는 목록에서 플러그인 ID를 먼저 확인한다.

```bash
codex plugin list | grep -i superpowers     # superpowers@<마켓플레이스>와 설치 상태를 보여 준다
codex plugin add superpowers@<마켓플레이스>
codex plugin list --json | grep -A6 '"name": "superpowers"'
```

설치 여부는 `codex plugin list`로 판단한다. Codex 설정 파일에 플러그인이 켜져 있다고 적혀 있어도, 예전 마켓플레이스로 설치한 항목은
지금 판이 읽지 않을 수 있다. 이 경우 목록에는 `not installed`로 나오고 새 세션에 스킬이 없다. 위 방법으로 다시 설치한다.

서브에이전트를 쓰는 `subagent-driven-development`는 Codex의 다중 에이전트 기능이 켜져 있어야 한다.
켜는 방법은 Superpowers 플러그인의 Codex 안내를 따른다. 꺼져 있으면 `executing-plans`로 순차 실행하고 그 사실을 기록한다.

### Cursor에 Superpowers를 설치한다

1. Cursor에서 대상 저장소를 연다. WSL의 저장소는 WSL에 연결한 창으로 연다.
2. Agent 대화창에 `/add-plugin superpowers`를 입력한다. 또는 플러그인 마켓플레이스에서 `superpowers`를 검색해서 설치한다.
3. Agent 대화를 새로 연다.

Cursor는 설치 상태를 터미널에서 확인할 수 없다. 상태 확인 스크립트의 `plugin files found`는 파일을 내려받은 적이 있다는 뜻이고,
지금 켜져 있다는 뜻이 아니다. 3절의 새 대화 확인이 유일한 판정 방법이다.

## 3. 새 세션에서 확인한다

플러그인 목록에 있어도 세션이 스킬을 읽지 못할 수 있다. 앱마다 **새 세션**을 열고 대상 저장소에서 아래 문장을 입력한다.
설치 전에 열어 둔 세션에는 새 플러그인이 반영되지 않는다.

```text
Do not modify anything and do not run commands. From the skills available in this session, look for these names
(a plugin prefix such as superpowers: is fine): brainstorming, using-git-worktrees, subagent-driven-development,
executing-plans, test-driven-development, systematic-debugging, requesting-code-review, receiving-code-review,
verification-before-completion, finishing-a-development-branch. Also list every skill whose name starts with speckit-.
Answer with exactly three lines: FOUND: <names as listed>, MISSING: <names>, SPECKIT: <names>.
```

`MISSING`이 비어 있고 `SPECKIT`에 10개(포크는 11개)가 나오면 된다. Claude Code와 Codex는 대화창을 열지 않고도 확인할 수 있다.
문장을 `PROBE` 변수에 넣고 실행한다.

```bash
claude -p "$PROBE" < /dev/null
codex exec -s read-only "$PROBE" < /dev/null
```

두 명령은 모델을 호출하므로 사용량이 든다. Cursor는 Agent 대화창에 같은 문장을 입력한다.
이 확인은 스킬이 목록에 있다는 것까지만 보여 준다. 핸드오프와 구현 규율이 실제로 지켜지는지는 [11 설치 후 동작 확인](11-smoke-test.md)으로 확인한다.

## 4. 결과를 기록한다

도입·업그레이드 작업에서는 `verification.md`에 앱별로 다음을 적는다. 한 앱의 결과를 다른 앱의 결과로 대신하지 않는다.

| 항목 | 기록 |
|---|---|
| 앱과 판 | `claude --version`, `codex --version`, Cursor의 판 |
| 상태 확인 스크립트 | 실행한 명령과 출력 |
| Superpowers 판 | 플러그인 목록에 나온 ID와 판 |
| 새 세션 확인 | `FOUND`·`MISSING`·`SPECKIT` 결과 |
| 한계 | 설치하지 않은 앱, 확인하지 못한 앱과 그 이유 |

설치하지 못한 앱에서는 구현 규율(`.specify/implementation-discipline.md`)의 동등한 순차 절차를 따르고 미설치 사실을 기록한다.
이를 플러그인 설치 검증으로 표시하지 않는다.

# 00. 환경 준비

아무 도구도 설치하지 않은 환경은 이 문서부터 시작한다. 이 저장소는 설치 가이드와 템플릿이며, clone만으로 도구가 설치되지는 않는다.
명령은 Linux·WSL의 Bash를 기준으로 한다. macOS에서는 GNU 도구가 필요한 명령을 확인한다. Windows에서는 이 가이드를 WSL 안에서 실행한다.

## 1. 기본 도구를 준비한다

| 도구 | 필요한 버전 | 설치 안내 |
|---|---|---|
| Git | 2.40 이상 | [Git 설치](https://git-scm.com/downloads) |
| Node.js | 20 이상. 설치 시 지원 중인 LTS 사용 | [Node.js 설치](https://nodejs.org/en/download) |
| Bash·curl | OS에서 제공하는 버전 | OS 패키지 관리자에서 설치 |
| uv | 0.9 이상 | [uv 설치](https://docs.astral.sh/uv/getting-started/installation/) |

uv가 없다면 다음 명령으로 설치한 뒤 새 터미널을 연다.

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

도구를 확인한다.

```bash
git --version
node --version
bash --version
uv --version
```

WSL에서는 작업 저장소를 Linux 파일시스템에 둔다. Python 도구와 의존성은 uv로 관리하며 다른 환경 관리자를 추가하지 않는다.

## 2. specify CLI를 설치한다

이 표준의 검증 기준은 **specify CLI 1.4.5**다. Python이 없어도 uv가 설치에 필요한 런타임을 준비할 수 있다.

```bash
uv tool install --python 3.12 specify-cli --from git+https://github.com/github/spec-kit.git@v1.4.5
uv tool update-shell
```

새 터미널을 열고 확인한다.

```bash
specify --version
```

`specify 1.4.5`가 나와야 한다. 이미 다른 판이 설치되어 있으면 덮어쓰기 전에 [08 업그레이드](08-upgrade.md)를 따른다.
설치 출처와 버전 고정 방식은 [spec-kit 공식 설치 안내](https://github.github.com/spec-kit/installation.html)를 따른다.
이 표준을 설치하는 동안 대상 저장소에서 `specify init --force`를 직접 실행하지 않는다. [03](03-adopt-standalone.md)에서 임시 디렉터리를 사용한다.

## 3. 에이전트와 Superpowers를 설치한다

사용할 앱을 설치하고 로그인한다. 저장소에는 세 통합을 모두 만들 수 있지만, 각 사용자는 실제 쓸 앱에 플러그인을 따로 설치해야 한다.

| 도구 | 앱 준비 | Superpowers 설치 위치·방법 |
|---|---|---|
| Claude Code | [공식 설치 안내](https://code.claude.com/docs/en/setup) | Claude 대화에서 `/plugin install superpowers@claude-plugins-official` |
| Codex | [공식 시작 안내](https://developers.openai.com/codex/quickstart) | CLI에서는 `/plugins`로 검색 화면을 열어 Superpowers 설치. 데스크톱에서는 Plugins 목록에서 검색 |
| Cursor | [공식 다운로드](https://cursor.com/downloads) | Agent 대화에서 `/add-plugin superpowers` 또는 플러그인 목록에서 검색 |

위의 `/plugin`, `/plugins`, `/add-plugin`은 앱 안에 입력한다. Bash 명령이 아니다.
설치 방법은 [Superpowers 원본 안내](https://github.com/obra/superpowers#installation)와 [Codex 플러그인 안내](https://learn.chatgpt.com/docs/plugins)에서 확인한다.
메뉴가 없으면 앱 버전과 플러그인 지원을 확인한다. 프로젝트 파일을 설치했다고 개인 환경의 플러그인까지 설치됐다고 판단하지 않는다.
앱별 설치 순서와 설치 뒤 확인 명령은 [12 에이전트별 설치와 상태 확인](12-agent-setup.md)에 자세히 적었다.

설치한 뒤 대상 저장소에서 상태를 확인한다. `missing`이 없어야 하고, `check`는 앱 안에서 직접 확인한다.

```bash
node "$SPEC_WORKFLOW/scripts/check-agent-setup.mjs"   # 도입한 저장소에서는 node .specify/scripts/check-agent-setup.mjs
```

새 세션에서 다음 스킬을 발견하고 내용을 읽을 수 있는지 확인한다.

- 설계: `brainstorming`
- 격리·실행: `using-git-worktrees`, `subagent-driven-development`, `executing-plans`
- 구현·원인 조사: `test-driven-development`, `systematic-debugging`
- 리뷰·검증: `requesting-code-review`, `receiving-code-review`, `verification-before-completion`
- 마무리: `finishing-a-development-branch`

`writing-plans`도 플러그인에 포함될 수 있다. 결합 워크플로에서는 plan·tasks를 spec-kit이 작성하므로 별도 계획 작성에는 쓰지 않는다.
서브에이전트 기능이 없는 앱에서도 `executing-plans`로 진행할 수 있다. 스킬 자체가 없으면 구현 규율의 동등 절차를 따르되,
미설치·대체 실행을 기록한다. 이를 완전한 플러그인 설치 검증으로 표시하지 않는다.

## 4. 표준과 대상 저장소를 준비한다

```bash
git clone https://github.com/okrbest/spec-workflow.git
export SPEC_WORKFLOW="$PWD/spec-workflow"
```

이 URL은 현재 표준 저장소의 배포 주소다. 다른 제품 저장소를 clone할 필요는 없다.
대상 저장소를 clone하거나 새 디렉터리에서 Git 저장소를 만든 뒤, 그 루트에서 다음을 실행한다.

```bash
export TARGET="$PWD"
git status --short
git branch --show-current
git log -1 --oneline
```

새 프로젝트는 `git init -b main`으로 시작하고 README 등 초기 파일을 커밋해 HEAD를 만든다.
Git 작성자 이름과 이메일이 없다면 자신의 값으로 해당 저장소의 `git config user.name`, `git config user.email`을 설정한다.
새 프로젝트에서 원격 서버는 필수가 아니다. 원본 동기화 모듈을 사용하려면 원본 remote가 필요하다.

이후 [02 프로젝트 프로필](02-project-profile.md)을 채우고 [03 기본 모듈 설치](03-adopt-standalone.md)를 진행한다.
기존 `.specify/`가 있으면 [10 기존 프로젝트 적용](10-adopt-existing.md)을 따른다.

# 13. UI 디자인 스킬을 결합한다

프론트엔드 작업에서는 `ui-ux-pro-max`로 필요한 UX 규칙을 찾고, `frontend-design`으로 화면의 시각적 방향을 정한다.
구현 뒤에는 `web-design-guidelines`로 코드를 검토하고 실제 브라우저에서 확인한다.
세 스킬은 필요할 때만 읽는다. 이미 정한 디자인을 매 태스크마다 다시 만들지 않는다.

이 문서는 UI 작업에 선택해서 적용하는 운영 가이드다. spec-kit은 명세·계획·태스크를 관리하고 Superpowers는 구현 규율을 담당한다.
기존 요청 분류와 단계 전환은 [06 일상 개발 흐름](06-daily-workflow.md)을 따른다. UI 스킬을 호출했다고 구현을 바로 시작하지 않는다.

## 역할을 나눈다

| 스킬과 원본 | 주 역할 | 실행할 때 | 재실행을 줄이는 기준 |
|---|---|---|---|
| [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 제품·플랫폼에 맞는 UX 규칙, 색상·글꼴·차트와 스택 지침을 찾는다 | 새 디자인 방향을 검토하거나 특정 상호작용의 근거가 필요할 때 | 기존 시스템이 있으면 재사용한다. 국소 문제는 해당 도메인만 검색한다 |
| [frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) | 실제 콘텐츠를 바탕으로 정보 위계·글꼴·색상·레이아웃을 구체화한다 | 새 화면이나 시각적 재설계의 방향을 정하고 구현할 때 | 확정한 토큰·레이아웃을 구현 입력으로 넘긴다. 단순 버그에서 스타일을 다시 정하지 않는다 |
| [web-design-guidelines](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md) | UI 코드의 접근성·입력·포커스·반응형 관련 문제를 검토한다 | 한 사용자 흐름의 구현이 끝났거나 UI 리뷰를 요청받았을 때 | 변경 파일과 관련 공통 컴포넌트를 지정한다. 수정 뒤 영향받는 항목을 다시 확인한다 |

세 스킬 모두 접근성·반응형을 다루지만 주 역할을 나누면 같은 체크리스트를 반복해서 읽을 필요가 줄어든다.
스킬의 검색 결과와 미적 권고는 설계 재료다. 사용자 요구와 프로젝트 원칙을 덮어쓰는 새 요구사항이 아니다.

## 설치하고 읽히는지 확인한다

설치 방식은 스킬마다 하나로 정한다. 같은 스킬을 여러 도구·범위로 설치하면 앱마다 다른 판이 읽히고, 스킬 목록만 봐서는 그 차이를 알 수 없다.

| 스킬 | 설치 범위 | 설치 도구와 판 |
|---|---|---|
| `ui-ux-pro-max` | **프로젝트 전용**. 개인 홈에 두지 않는다 | Skills CLI, 원본 릴리스 태그 고정(`#vX.Y.Z`) |
| `frontend-design`, `web-design-guidelines` | 개인 또는 프로젝트 | Skills CLI |

### ui-ux-pro-max는 저장소에 릴리스 태그로 고정한다

`ui-ux-pro-max`는 검색 스크립트와 데이터를 가진다. 판이 다르면 같은 질의의 결과가 달라지므로 팀이 저장소의 한 사본을 함께 쓴다.
담당자 한 사람이 작업 브랜치에서 설치하고 커밋한다. 다른 팀원은 저장소를 받기만 한다.

```bash
npx skills add 'nextlevelbuilder/ui-ux-pro-max-skill#v2.15.0' --skill ui-ux-pro-max -a claude-code codex cursor -y
git add .agents/skills/ui-ux-pro-max .claude/skills/ui-ux-pro-max skills-lock.json
```

| 결과 | 읽는 앱 |
|---|---|
| `.agents/skills/ui-ux-pro-max`(원본 사본) | Codex, Cursor |
| `.claude/skills/ui-ux-pro-max`(위 사본을 가리키는 상대 심볼릭 링크) | Claude Code |
| `skills-lock.json`의 `ref`(태그)·`commit`·`computedHash` | 판 기록과 복원 |

이렇게 정한 이유는 다음과 같다. 2026-12-05에 Skills CLI 1.10.1과 `ui-ux-pro-max-cli` 2.15.0으로 확인했다.

- **태그를 고정한다.** 태그 없이 설치하면 원본 main의 미릴리스 커밋이 들어온다. `#v2.15.0`으로 설치한 데이터는 `uipro` 2.15.0이 설치하는 데이터와 같다.
  `npx skills update`는 고정한 태그를 유지한다. 판을 올릴 때는 아래 절차로 태그를 바꾼다.
- **Skills CLI만 쓴다.** 원본은 `uipro`(npm `ui-ux-pro-max-cli`) 설치를 권하지만, 팀 표준에서는 쓰지 않는다.
  `uipro`는 앱마다 별도 사본을 만들고, `design`·`brand`·`ui-styling`·`design-system`·`slides`·`banner-design` 동반 스킬을 함께 설치하며,
  락 파일을 남기지 않고, `SKILL.md`에 설치 위치를 써 넣는다. Claude 마켓플레이스 플러그인과 `gh skill install`도 쓰지 않는다.
  예전 패키지 `uipro-cli`는 갱신되지 않는다.
- **개인 홈에 두지 않는다.** 개인 사본은 그 컴퓨터의 모든 프로젝트가 함께 읽으므로 프로젝트마다 다른 판에 맞출 수 없다.
  Claude Code는 개인 사본을 프로젝트 사본보다 먼저 읽는다([Claude Code 스킬 문서](https://code.claude.com/docs/en/skills), 2026-12-02에 실제 호출로 확인).
  Codex와 Cursor의 우선순위는 확인하지 않았다.

사본이 빠졌거나 손상된 체크아웃에서는 락 파일의 판을 복원한다. `-a`를 빼면 그 컴퓨터에서 마지막으로 고른 에이전트(다른 도구 포함)에도 링크를 만든다.

```bash
npx skills install --frozen-lockfile -a claude-code codex cursor
```

검색 스크립트와 데이터를 리뷰할 수 있도록 커밋한다. 커밋 훅의 포매터·라이선스 헤더 도구·문서 lint가 이 디렉터리를 고치지 않게 제외한다.
원본 파일을 고치면 락 파일의 해시와 달라진다. 심볼릭 링크를 커밋하기 어려운 환경에서만 `--copy`를 쓴다.

### 판을 올린다

담당자가 원본의 릴리스 기록을 확인한 뒤 작업 브랜치에서 진행한다.

```bash
npx skills remove ui-ux-pro-max -y
npx skills add 'nextlevelbuilder/ui-ux-pro-max-skill#v<새 판>' --skill ui-ux-pro-max -a claude-code codex cursor -y
git diff --stat -- .agents/skills/ui-ux-pro-max skills-lock.json
node .specify/scripts/check-ui-skills.mjs
```

`SKILL.md`, 참조 자료, 검색 옵션과 스크립트의 diff를 검토한다. 스크립트가 네트워크·외부 명령·홈 디렉터리에 접근하지 않는지도 확인한다.
커밋한 뒤 팀에 "저장소를 받고 새 세션을 연다"고 알린다.

### frontend-design과 web-design-guidelines

지침만 있는 스킬이라 판 차이의 영향이 작다. 개인 범위로 두면 각자 한 번 설치한다. 팀이 판을 맞춰야 하면 같은 방식으로 프로젝트에 둔다.

```bash
npx skills add anthropics/skills --skill frontend-design -g -a claude-code codex cursor -y
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -g -a claude-code codex cursor -y
```

개인 범위(`-g`)는 `~/.agents/skills/<스킬>`에 원본을 두고(Codex·Cursor가 읽는다) `~/.claude/skills/<스킬>`에 심볼릭 링크를 만든다.
설치한 스킬은 새 세션부터 읽힌다. 설치 옵션은 [Skills CLI 공식 문서](https://github.com/vercel-labs/skills)를 따른다.

### 상태를 한 번에 확인한다

`check-ui-skills.mjs`는 앱마다 세 스킬을 찾고, 개인 사본과 프로젝트 사본의 판이 같은지 비교한다. 아무것도 고치지 않는다.

```bash
node .specify/scripts/check-ui-skills.mjs            # 스크립트를 복사한 저장소
node "$SPEC_WORKFLOW/scripts/check-ui-skills.mjs"    # 복사하기 전: 대상 저장소에서 표준의 사본을 실행한다
```

```text
python3       cli                    ok        Python 3.12.0
claude        frontend-design        ok        personal ~/.claude/skills/frontend-design
claude        ui-ux-pro-max          ok        project .claude/skills/ui-ux-pro-max (v2.15.0)
codex         ui-ux-pro-max          differs   personal ~/.agents/skills/ui-ux-pro-max differs from project .agents/skills/ui-ux-pro-max; the app may load the personal copy instead: remove the personal copy (...)
cursor-agent  ui-ux-pro-max          unpinned  skills-lock.json does not pin ui-ux-pro-max to a release tag (uipro or an untagged install); reinstall it: ...
```

| 상태 | 뜻 | 할 일 |
|---|---|---|
| `ok` | 스킬을 찾았다. `ui-ux-pro-max`는 프로젝트 사본과 고정한 태그를 함께 보여 준다 | 새 세션 확인으로 넘어간다 |
| `missing` | 없다. `ui-ux-pro-max`는 개인 홈에만 있거나 `scripts/search.py`·`data/`가 없어도 해당한다. 종료 코드가 1이다 | 설명의 명령으로 프로젝트에 설치한다 |
| `differs` | 개인 사본과 프로젝트 사본의 판이 다르다. 종료 코드가 1이다 | 개인 사본을 지운다(아래 절) |
| `unpinned` | 프로젝트에 `ui-ux-pro-max`가 있지만 `skills-lock.json`에 릴리스 태그가 없다. `uipro`나 태그 없는 설치다. 종료 코드가 1이다 | 담당자가 지우고 태그를 붙여 다시 설치한다 |

| 항목 | 기준 |
|---|---|
| 프로젝트 사본 | Claude는 `.claude/skills`, Codex는 `.agents/skills`, Cursor는 `.cursor/skills`와 `.agents/skills`에서 찾는다 |
| 개인 사본 | Claude는 `~/.claude/skills`, Codex는 `~/.agents/skills`·`~/.codex/skills`, Cursor는 `~/.cursor/skills`·`~/.agents/skills`에서 찾는다 |
| `same-name` | 세 스킬 외에 프로젝트에 있는 스킬 중 개인 홈에 같은 이름의 사본이 있으면 판을 비교한다. `uipro`가 함께 넣은 동반 스킬이 여기에 해당한다 |
| `python3 cli` | `ui-ux-pro-max`의 검색 스크립트를 실행할 Python 3이 있는지 본다 |

쓰지 않는 앱은 `--agents claude,codex`처럼 뺀다. 이 검사는 알려진 경로만 읽으므로 플러그인 형태로 설치한 스킬은 찾지 못한다.
스킬이 실제로 읽히는지는 새 세션에서 확인한다.

```text
파일을 수정하거나 스크립트를 실행하지 말고 frontend-design, ui-ux-pro-max,
web-design-guidelines의 발견 여부와 실제 경로를 알려 줘.
발견한 SKILL.md를 읽고 각 스킬의 역할을 한 줄씩 설명해 줘.
이름이 겹치는 사본이 있으면 원본과 현재 선택한 경로를 알려 줘.
```

`web-design-guidelines`는 설치된 `SKILL.md`가 지시하는 참조 규칙을 읽어야 한다.
2026-12-02에 확인한 Vercel 판은 동봉한 `references/command.md`를 사용하며, 리뷰마다 네트워크에서 규칙을 받지 않는다.

`check-agent-setup.mjs`와 `check-workflow-wiring.mjs`는 이 세 선택 스킬을 검사하지 않는다. 세 스킬은 `check-ui-skills.mjs`가 본다.
검사 통과와 위의 실제 로드 확인을 구분해서 기록한다. 설치만으로 스킬이 자동 적용되지 않는다.

### 개인 사본을 정리한다

`ui-ux-pro-max`가 `differs`이면 개인 사본을 지운다. 프로젝트 판으로 맞추지 않는다. 다른 프로젝트가 다른 판을 고정하면 다시 어긋나기 때문이다.

```bash
npx skills remove ui-ux-pro-max -g -y          # Skills CLI로 설치한 개인 사본
uipro uninstall --ai claude --global           # uipro로 설치한 개인 사본. 설치한 앱마다 --ai를 바꿔 실행한다
```

`uipro uninstall`은 동반 스킬도 함께 지울 수 있다. 동반 스킬을 계속 쓰려면 먼저 백업하거나 `~/.claude/skills/ui-ux-pro-max`만 직접 지운다.
동반 스킬 `design`·`banner-design`은 `ui-ux-pro-max`를 이름으로 부른다. 지운 뒤에는 프로젝트 사본이 있는 저장소에서만 그 기능이 동작한다.
홈 디렉터리를 바꾸는 명령은 개발자의 동의를 받고 실행한다. 지운 뒤 새 세션을 연다.

`frontend-design`·`web-design-guidelines`나 `same-name`이 `differs`이면 개인 사본을 `npx skills update <스킬> -g`로 맞추거나 지운다.
맞춘 뒤에도 `differs`이면 프로젝트 사본이 뒤처진 것이다. 프로젝트 사본을 관리하는 사람에게 알린다.

## 작업 범위에 맞춰 고른다

| 요청 | 적용 순서 | 생략할 일 |
|---|---|---|
| 제품의 새 시각적 방향·전면 개편 | 기존 자산 확인 → `ui-ux-pro-max` 설계 후보 → `frontend-design` 구체화 → spec-kit → 구현·검토 | 근거 없는 기본 테마 적용 |
| 기존 제품의 새 화면 | 기존 토큰·컴포넌트 확인 → 필요한 UX 검색 → `frontend-design`으로 미정인 화면 구성 결정 → 구현·검토 | 제품 전체 디자인 시스템 재생성 |
| 특정 입력·포커스·줄바꿈 버그 | 기존 기대 동작·원인 확인 → 필요한 UX/스택 검색 → 회귀 테스트와 수정 → 관련 규칙 검토 | 새 색상·글꼴 선정, 전체 페이지 재설계 |
| UI 검토만 요청 | `web-design-guidelines` → 필요하면 UX 근거 검색·브라우저 확인 → 발견 사항 보고 | 요청하지 않은 수정 |
| UI와 무관한 백엔드·문서 작업 | 기존 결합 흐름 | 세 UI 스킬 로드 |

새 상호작용이나 수용 기준을 정해야 하면 전체 결합 흐름으로 간다. 기존 기준을 복원하는 국소 버그는 디버깅·TDD 절차를 따른다.
단순 문구·스타일 수정도 [단순 수정 조건](06-daily-workflow.md#단순-수정은-조건을-모두-확인한다)에 맞는지 먼저 판단한다.

## 단계별 입력과 결과를 연결한다

| 기존 단계 | UI 작업 | 다음 단계에 남길 결과 |
|---|---|---|
| brainstorming | 사용자·주요 과업·실제 콘텐츠·기존 디자인·플랫폼을 확인한다. 필요한 UX 근거를 찾고 시각적 대안을 좁힌다 | 대상 화면, 상태·흐름, 채택한 방향과 이유, 미정 사항 |
| constitution 확인 | 접근성 목표, 브랜드·컴포넌트 규칙, 검증 수단을 확인한다 | 유지할 원칙과 필요한 개정 사항 |
| specify / clarify | 사용자가 할 수 있어야 할 행동과 화면 상태를 정의한다 | `spec.md`의 사용자 시나리오·FR·측정 가능한 SC. CSS 값이나 라이브러리 선정은 plan으로 넘긴다 |
| plan | `frontend-design`으로 시각적 결정을 구체화한다. `ui-ux-pro-max`는 빠진 UX·스택 지침만 보완한다 | `plan.md`의 토큰·컴포넌트 재사용, 레이아웃·반응형·포커스·상태 설계와 근거 경로 |
| tasks / analyze | 구현·동작 테스트·UI 리뷰·브라우저 검증 과제를 분리하고 선후 관계를 확인한다 | `tasks.md`의 과제 ID, 대상 파일, 검증 방법과 FR/SC 연결 |
| implement | 승인된 설계와 기존 토큰으로 구현한다. 동작 변경에는 TDD를 적용한다 | 구현 코드, 테스트 실패·통과 출력, 설계에서 벗어난 사항 |
| 리뷰·완료 전 검증 | `web-design-guidelines`로 변경 코드를 검토한다. 브라우저에서 화면과 상호작용을 확인한다 | `verification.md`의 발견 사항·조치·재검사, 실제 실행 결과와 SC 측정값 |
| converge / 브랜치 마무리 | 미충족 요구와 검증 누락을 확인한다 | 남은 일은 기존 `tasks.md`로 돌린다. 완료 판단은 기본 규율을 따른다 |

brainstorming에서 방향을 이미 정했다면 plan에서 같은 대안을 다시 만들지 않는다.
`frontend-design`의 내부 계획·구현 절차는 현재 spec-kit 단계 안에서 수행한다. 별도 `writing-plans`나 두 번째 `tasks.md`를 만들지 않는다.
프로젝트가 brainstorming → spec-kit 전환에 명시적 사용자 선택을 요구하면 그 지점을 유지한다.

## 설계 정본을 하나로 유지한다

기존 CSS 변수·테마·컴포넌트 문서·Storybook을 먼저 읽고 `plan.md`에서 참조한다.
업무용 화면에서는 정보 밀도와 반복 작업의 효율을 우선한다. 브랜드의 기존 글꼴이나 카드 구성을 단지 흔하다는 이유로 교체하지 않는다.
랜딩 페이지의 장식·동작을 관리자 화면에 그대로 적용하지 않는다. 한국어 글꼴 지원, 긴 번역문, 숫자·날짜 표시도 실제 콘텐츠로 확인한다.

세부 설계가 길면 `specs/<feature>/ui-design.md`에 두고 `plan.md`에서 연결한다. 이 파일은 설계 참고 자료이며 실행 상태는 `tasks.md`에만 둔다.
최소한 다음을 적는다.

- 대상 사용자·과업·화면과 주요 콘텐츠
- 기존 토큰·컴포넌트 경로, 재사용할 부분과 새로 정할 부분
- 정보 위계·레이아웃·반응형 전환·색상·글꼴·여백
- loading·empty·error·success·disabled 등 해당 화면에 필요한 상태
- 키보드 이동·포커스·이름과 레이블·동작 줄이기 설정
- 검증할 시나리오와 FR/SC, 결정 근거·예외

`ui-ux-pro-max --persist`는 기본으로 실행하지 않는다. 검색 출력은 초안이며 내용과 적용 범위를 검토한 뒤 저장한다.
팀이 `design-system/<project>/MASTER.md`와 페이지별 문서를 이미 쓴다면 그 경로를 설계 정본으로 연결한다.
같은 토큰을 `ui-design.md`에 다시 복사하지 않는다. 페이지별 예외는 범위·이유를 기록하고 기존 MASTER를 무심코 덮어쓰지 않는다.
규칙이 충돌하면 제품 요구·플랫폼·접근성 목표를 확인해 결정한다. 미적 권고로 기능이나 접근성 기준을 낮추지 않는다.

## 검색과 문맥을 작게 유지한다

`ui-ux-pro-max`는 한 검색에 한 목적을 넣는다. 새 방향이 필요하면 `--design-system`, 국소 문제면 `--domain`,
구현 방식이 필요하면 실제 프레임워크에 맞는 `--stack`을 고른다. `--stack react`는 예시이며 기존 프로젝트의 스택을 우선한다.

아래 명령은 Python 환경을 uv로 관리하는 프로젝트의 예시다. 저장소 루트에서 프로젝트 사본의 경로로 실행한다.
읽힌 `SKILL.md`가 다른 경로를 안내해도 같다. 검색 스크립트는 표준 라이브러리만 사용하므로 별도 패키지나 환경 관리자를 추가하지 않는다.

```bash
UI_SKILL_DIR=.agents/skills/ui-ux-pro-max

# 제품 전체의 새 방향이 필요할 때만 실행한다.
uv run --no-project "$UI_SKILL_DIR/scripts/search.py" "internal analytics dashboard" --design-system

# 입력 오류 안내의 동작을 검토한다.
uv run --no-project "$UI_SKILL_DIR/scripts/search.py" "error summary validation" --domain ux

# 구현 지침이 추가로 필요할 때 실행한다.
uv run --no-project "$UI_SKILL_DIR/scripts/search.py" "form error focus" --stack react
```

검색 결과의 도메인·플랫폼·실제 문제와의 관련성을 확인한다. 빗나가면 질의를 좁혀 한 번 더 검색한다.
그래도 맞지 않으면 확인한 근거가 없다고 기록하고 일반 지침과 구분한다. 관련 없는 검색 결과를 설계 문서에 저장하지 않는다.
새 세션이나 다른 실행자에게는 대상 태스크, 설계 정본 경로, 관련 파일, 적용할 규칙과 검증 방법을 넘긴다.
스킬 전체와 검색 결과 전체를 모든 과제에 반복해서 붙이지 않는다.

## 검토와 실행 검증을 구분한다

`web-design-guidelines`는 코드 리뷰다. 결과가 깨끗해도 브라우저의 화면·키보드 동작이나 접근성 목표를 충족했다는 뜻은 아니다.
기존 Superpowers의 명세·코드 리뷰에 UI 검토 결과를 합치고, 같은 문제를 별도 태스크로 중복 등록하지 않는다.
리뷰 범위는 변경 파일에서 시작하되 공통 토큰·컴포넌트를 바꿨다면 대표 사용 화면까지 넓힌다.

1. 구현 전 기준선과 비교해 기존 문제와 새 문제를 구분한다. `file:line`, 재현 조건, 적용 규칙과 근거를 남긴다.
2. 기능·접근성을 막는 문제를 해결한다. 취향이나 제품에 맞지 않는 권고는 이유를 적어 구분한다. 규칙을 무조건 코드로 옮기지 않는다.
3. 관련 테스트와 프로젝트의 lint·타입 검사를 실행한다. 한 사용자 흐름이 완성되면 브라우저 검증을 묶어서 실행한다.
4. 지원 화면 크기와 테마에서 실제 콘텐츠를 확인한다. 긴 한국어·URL, 빈 데이터, 로딩·오류 상태, 키보드 이동·포커스 복귀·확대·동작 줄이기 설정을 해당 범위에서 점검한다.
5. 스크린샷에는 화면·상태·viewport·테마를 표시한다. 자동 접근성 검사, 수동 키보드 확인, 스크린리더 확인은 각각 실행 여부와 결과를 적는다.
6. 수정 후 영향받는 검사와 quickstart를 다시 실행하고 SC 측정값을 기록한다. 실행하지 못한 브라우저·보조 기술 검사는 통과로 쓰지 않는다.

스크린샷만으로 입력·포커스 동작을 검증할 수 없고, 정적 리뷰나 자동 접근성 검사만으로 접근성 준수를 선언할 수 없다.
명세가 요구한 검증을 못 했다면 완료 조건을 충족하지 못한 것이다. 남은 일을 `tasks.md`에 연결한다.
검증 기록은 [07 검증과 CI](07-verification.md)의 기준선 비교 방식에 맞춘다.

## 프로젝트 지침에 연결한다

이 가이드를 읽었다고 기존 도입 프로젝트에 규칙이 배포되지는 않는다. 채택할 때는 다음을 한다.

1. 상태 확인 스크립트와 테스트를 복사한다. `lib/workflow-env.mjs`는 도입할 때 이미 복사한 파일을 쓴다.

   ```bash
   cp "$SPEC_WORKFLOW/scripts/check-ui-skills.mjs" .specify/scripts/
   cp "$SPEC_WORKFLOW/scripts/tests/ui-skills.test.mjs" .specify/scripts/tests/
   node .specify/scripts/tests/ui-skills.test.mjs
   ```

2. 담당자가 `ui-ux-pro-max`를 릴리스 태그로 프로젝트에 설치한다("ui-ux-pro-max는 저장소에 릴리스 태그로 고정한다" 절).
   커밋 훅의 포매터·라이선스 헤더 도구·문서 lint의 제외 목록에 `.agents/skills/ui-ux-pro-max`와 `skills-lock.json`을 넣는다.
3. 프로젝트 운영 문서에 적용 범위, 스킬별 설치 범위와 기준 판, 판 올리기 담당자, 기존 디자인 자산의 경로를 적는다.
4. 아래 블록을 `AGENTS.md`의 프로젝트 소유 영역에 추가한다. 스킬 경로와 설치 명령은 프로젝트가 정한 범위에 맞춰 적는다.

Claude는 `CLAUDE.md`의 import, Cursor는 사용하는 문맥 진입점에서 같은 규칙을 읽는지 확인한다.
표준이 렌더링한 관리 블록과 생성된 `speckit-*` 스킬은 직접 고치지 않는다.
필수 게이트로 승격하려면 constitution과 preset 원본에 반영하고 기존 재합성·검증 절차를 따른다.

```markdown
## UI 작업

- UI 변경도 기존 요청 분류와 spec-kit·Superpowers 흐름을 따른다.
- 기존 토큰·컴포넌트를 먼저 읽는다. 새 UX 근거가 필요하면 ui-ux-pro-max의 관련 검색만 실행한다.
- 새 화면·시각적 재설계에는 frontend-design을 읽고 현재 단계에서 설계를 정리한다.
  확정한 설계는 plan.md에서 연결하고, 구현·완료 상태는 tasks.md에서만 관리한다.
- 구현한 사용자 흐름은 web-design-guidelines로 변경 파일과 관련 공통 컴포넌트를 검토한다.
  브라우저 확인과 동작 테스트 결과를 별도로 기록한다.
- 세 스킬은 자동 적용되지 않는다. 사용한 스킬·설계 경로·검토 범위·실행 결과·미검증 항목을 남긴다.
  없는 스킬은 동등한 검토를 수행하고 대체한 사실을 밝힌다. 확인하지 않은 항목은 통과로 표시하지 않는다.
- UI 작업을 시작할 때 `node .specify/scripts/check-ui-skills.mjs`를 실행하고 자신의 스킬 목록에서도 세 스킬을 확인한다.
  `missing`·`differs`·`unpinned`가 있으면 작업을 이어가기 전에 항목과 명령을 사용자에게 알리고 실행할지 묻는다. 한 세션에 한 번만 묻는다.
  홈 디렉터리를 바꾸는 명령은 동의 없이 실행하지 않는다. 설치·갱신한 스킬은 새 세션부터 읽힌다고 안내한다.
  사용자가 하지 않기로 하면 그대로 진행하고, 대체한 검토나 판이 다른 채로 진행한 사실을 결과에 적는다.
- ui-ux-pro-max는 저장소의 사본(.agents/skills/ui-ux-pro-max, 릴리스 태그 고정)만 쓴다. uipro로 설치하지 않고 개인 홈에 사본을 두지 않는다.
  딸린 스크립트는 이 사본의 경로로 실행한다. 읽힌 SKILL.md가 다른 경로를 안내해도 같다.
```

Codex에서는 각 단계에 맞춰 다음처럼 요청할 수 있다. Claude·Cursor에서는 설치된 목록의 스킬 호출 표기를 사용한다.

```text
# plan 단계의 예
$speckit-plan 기존 디자인 토큰과 컴포넌트를 먼저 확인해 줘.
$ui-ux-pro-max로 빠진 UX 근거만 검색하고, $frontend-design으로 이번 화면의
정보 위계와 레이아웃을 구체화해 plan.md에 연결해 줘. 아직 구현하지 마.

# 구현 뒤 리뷰의 예
$web-design-guidelines 이번 태스크에서 변경한 UI 파일과 관련 공통 컴포넌트를 검토해 줘.
file:line 발견 사항과 기존 문제·새 문제를 구분해 줘. 코드는 수정하지 마.
브라우저 검증이 필요한 항목은 따로 적어 줘.
```

도입 후에는 대표 UI 과제 하나에서 실제 스킬 로드 → 설계 참조 → 코드 리뷰 → 브라우저 확인 → 검증 기록까지 실행한다.
이 확인이 끝나기 전에는 설치 확인만 마친 상태로 기록한다.

## 원본과 업데이트

역할과 명령은 2026-12-02에 확인한 원본 지침을 기준으로 정리했다. 이 가이드의 단계 배치와 정본 관리 방식은 spec-workflow의 결합 권고다.

- [Anthropic frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)
- [Vercel web-design-guidelines](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md)와 [동봉 리뷰 규칙](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/references/command.md)
- [UI UX Pro Max 지침](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md)
- [Skills CLI](https://github.com/vercel-labs/skills)

스킬을 업데이트하면 `SKILL.md`, 참조 파일, 검색 옵션의 diff를 확인하고 새 세션에서 다시 읽는다.
`ui-ux-pro-max`는 "판을 올린다" 절의 절차로 태그를 바꾸고 `check-ui-skills.mjs`를 다시 실행한다.
가이드와 설치된 판이 다르면 원본의 실제 동작을 확인한 뒤 팀 지침을 갱신한다.

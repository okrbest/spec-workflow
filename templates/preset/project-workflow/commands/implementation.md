<!-- spec-workflow v1.0.0: project -->
## Project workflow

Read `.specify/memory/constitution.md` and `{{WORKFLOW_DOC}}` from the repository root.
Write artifacts in Korean with repository-relative paths; preserve identifiers and commands.
Create a work branch before editing. Do not assume spec-kit creates Git branches.
Preserve existing project instructions and user changes.
Project rules refine the generic steps below and take precedence over any exemption in them.

## Implementation discipline

Before acting, read `.specify/implementation-discipline.md`. Explicitly load the applicable
Superpowers test-driven-development and verification-before-completion skills from the current agent
registry. Load systematic-debugging for unexpected failures. If unavailable, report that and follow
the documented equivalent. Do not persist plugin cache paths.
Every behavior change gets its test first: watch it fail, then make it pass. Wording such as "if you need to"
in the steps below does not waive this. Compare checks with the recorded baseline instead of assuming a clean tree.
Record failure/pass evidence, run quickstart.md, and measure SC-###. Do not mark unrun checks as passed.
Keep implementation tasks in tasks.md and evidence in verification.md.
After implementation use speckit-converge to assess remaining gaps; an unfinished task or unverified
criterion must not become Converged just because implementation stopped.

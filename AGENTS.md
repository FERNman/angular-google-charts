# Notes for agents

## Commits and pull requests

Pull requests are squash-merged. The squash commit uses the **PR title as its subject and the PR description as its body**, so write both as a commit message. Commits on the PR branch don't end up on `master`.

- **Title:** an unscoped [Conventional Commit](https://www.conventionalcommits.org/), e.g. `feat: add view input for charts inside dashboards` or `fix: …`, `chore: …`, `ci: …`, `docs: …`, `test: …`. No scopes. Mark breaking changes with `!`, e.g. `feat!: …`.
- **Description:** explains what changed and why. It stays in the git history, so keep it self-contained.
  - Reference issues with `Closes #123`.
  - For breaking changes, end with a `BREAKING CHANGE: <what users have to do>` line, on its own and not inside a code block.

`npm run release` (standard-version) builds the CHANGELOG from these commits: `feat` and `fix` titles become entries, and `BREAKING CHANGE` lines become the breaking changes section.

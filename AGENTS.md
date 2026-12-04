# Notes for agents

## Commits and pull requests

Pull requests are squash-merged. The squash commit uses the **PR title as its subject and the PR description as its body**, so write both as a commit message. Commits on the PR branch don't end up on `master`.

- **Title:** an unscoped [Conventional Commit](https://www.conventionalcommits.org/), e.g. `feat: add view input for charts inside dashboards` or `fix: …`, `chore: …`, `ci: …`, `docs: …`, `test: …`. No scopes. Mark breaking changes with `!`, e.g. `feat!: …`.
- **Description:** explains what changed and why. It stays in the git history, so keep it self-contained.
  - Reference issues with `Closes #123`.
  - For breaking changes, end with a `BREAKING CHANGE: <what users have to do>` line, on its own and not inside a code block.

## Releases

Releases are managed by [release-please](https://github.com/googleapis/release-please). On every push to `master`, it opens or updates a release PR (`chore: release x.y.z`) with the next version and CHANGELOG, derived from the squash commits: `fix` is a patch, `feat` a minor and a breaking change a major release. `feat` and `fix` titles become CHANGELOG entries, and `BREAKING CHANGE` lines the breaking changes section.

Merging the release PR creates the tag and GitHub release and stages the package on npm. A maintainer then publishes it with `npm stage approve` (2FA). Release PRs are opened with the workflow's `GITHUB_TOKEN`, so CI doesn't start on them by itself: a maintainer approves the workflow run on the PR, and merges it once the checks pass.

### Versioning

The major version is the lowest Angular major the library supports, e.g. 21.x supports Angular 21 and 22.

- Breaking changes are only allowed in a release that moves to a new Angular major. Don't open `feat!` or `BREAKING CHANGE` PRs if the aim is to release a patch or minor version.
- Supporting another Angular major without breaking changes, e.g. by widening the peer dependencies, is a `feat`, i.e. a minor release.
- If release-please's next major doesn't match the new lowest Angular major, e.g. because a non-LTS Angular major is skipped, add a `Release-As: <major>.0.0` line to the PR description, next to its `BREAKING CHANGE` line.

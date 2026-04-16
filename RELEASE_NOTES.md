# Release Notes

## v0.2.0

This release turns `repo2agent` from a generator into a sharable scoring tool.

Highlights:

- `repo2agent score .` returns an agent-readiness score, grade, and actionable improvements.
- `repo2agent score . --badge` prints badge markdown for social posts and README usage.
- `repo2agent score . --write-readme` inserts or refreshes the score badge in the root README automatically.
- `repo2agent init .` now emits score artifacts inside `.ai/`.

Recommended launch demo:

```bash
repo2agent score . --write-readme
repo2agent init .
```

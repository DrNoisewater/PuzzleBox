---
name: release
description: Put the current version of Puzzle Box live. Use for "release it", "publish", "update the live game".
---

# Release

The live game is a claude.ai artifact: https://claude.ai/artifact/Lum7DKFFbqjSGdQntDKReg (id `a13b7e17-da9e-48b3-80de-8d4a951ecf19`). It belongs to the owner and is private to them unless they share it. Only release when asked.

1. `python3 dev/check.py` has to end with "Ready to release."
2. `python3 dev/release.py` lists the files to send and any to remove.
3. Find the artifact tools. They may be called `Artifact`, or start with `mcp__claude-artifacts__`.
   - **You have them:** read the artifact's current version. If it isn't the "Live now" version from step 2, someone released from elsewhere: stop and say so. Otherwise publish only the listed files, over that version, each at the same path it has here, and remove the ones listed under "To remove". Never send `dev/`, `docs/` or `.claude/`.
   - **You don't:** say so plainly. Commit and push, and tell the owner to open Claude and say "release PuzzleBox from the repo".
4. `python3 dev/release.py done VERSION` with the new version, then commit `dev/released.json`.
5. If the rules or the list of puzzles changed, update `docs/design.md` in the same commit.

Limits for one publish: 256 files and 64 MB. For more, send it in two goes, with `index.html` and `js/` last so the page never asks for a file that isn't there yet.

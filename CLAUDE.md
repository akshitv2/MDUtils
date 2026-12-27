On every change, bump `VERSION` in `js/app.js` using semver (major: breaking, minor: new feature, patch: anything else).
Then run `python build.py`, so the rebuilt `dist/index.html` goes in the same commit as the change.

Work on `main`: don't create a branch for changes. Don't commit either: leave the changes in the
working tree, ready for the user to stage and commit.

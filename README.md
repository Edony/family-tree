# Family Tree

Design prototype: Heartwood pages with three kinds of family tree.

The pages are plain HTML in `public/concepts-g` (landing, dashboard, timeline, tree), with their
photographs in `public/concepts-g/assets/photos`. `/` leads to the landing page.

```bash
npm install
npm run dev
```

The earlier concepts (A to F, Heartwood, Keepsake, Quiet Archive) are in the git history up to commit `31f81e9`.

## The family tree

`tree.html` draws the same family in three ways (buttons 1, 2, 3). Nothing is placed by hand: every
position is worked out from the people and couples in `tree-data.js`, so the trees keep working as
the family grows. "Add a relative" adds people in the browser only.

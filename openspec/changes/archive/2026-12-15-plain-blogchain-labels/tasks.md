# Tasks

## 1. Styles

- [x] 1.1 In `assets/style.css`, delete the `.post-blogchain` rule that sets `border` and `padding`, the light-mode `.post-meta a.post-blogchain:hover` background rule, and the dark-mode `.post-meta a.post-blogchain:hover` background rule, leaving the shared `.post-type, .post-blogchain` and `a.post-type, a.post-blogchain` rules in place; verify `grep -n 'post-blogchain' assets/style.css` shows only the shared rules
- [x] 1.2 Verify in a browser on `/blog/ai-success-and-failure-modes/` (an "at the edges" post in "Prompt Protocols"), in light and dark mode: the computed `border`, `padding` and `background-color` of `a.post-blogchain` match `a.post-type`, both labels have the same colour and font size, hovering the blogchain label underlines it with no background, and the label still links to `/blog/blogchain/prompt-protocols/`

## 2. Integration checks

- [x] 2.1 Build into a fresh output folder and verify that only `assets/style.css` differs from a build made before the change
- [x] 2.2 Run `openspec validate plain-blogchain-labels --strict` and `npm test`, and verify both pass

## Workflow follow-up

- Archive the change after review, syncing the delta into `openspec/specs/blog-posts/spec.md`.

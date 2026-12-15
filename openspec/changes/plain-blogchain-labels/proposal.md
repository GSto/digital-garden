# Proposal

## Why

On post pages the blogchain label (for example "prompt protocols") is drawn inside a bordered box, so it reads as a button while the post type next to it reads as plain text. Both are now ordinary links to listing pages, and they should look like the same kind of thing.

## What Changes

- The blogchain label on post pages loses its border, padding and shaded hover background, and is styled exactly like the post type label: same colour, lowercase, no underline at rest, underline on hover.
- Light and dark mode both drop the box.
- Nothing else changes: label text, link targets, and the type and blogchain listing pages stay as they are.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `blog-posts`: the Post metadata display requirement gains a rule that the type and blogchain labels share one plain-text style.

## Impact

- `assets/style.css` only: remove the `.post-blogchain` border rule and the two `a.post-blogchain:hover` background rules (light and dark).
- No template, data or dependency changes.

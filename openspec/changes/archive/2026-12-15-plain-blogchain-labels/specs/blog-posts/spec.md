# Spec Delta

## MODIFIED Requirements

### Requirement: Post metadata display
Each post page SHALL show the title, the subtitle when present, the original publish date, the post type, each blogchain, and a link to the original post on Substack. The post type SHALL link to its type listing page and each blogchain SHALL link to its blogchain listing page. Blogchain labels SHALL be styled the same as the post type label, as plain text with no border or background.

#### Scenario: Post with a blogchain
- **WHEN** a reader opens a post in the "Prompt Protocols" blogchain
- **THEN** the page shows its publish date, its post type, "Prompt Protocols", and a link to the Substack original

#### Scenario: Post without a blogchain
- **WHEN** a reader opens a post with no blogchains
- **THEN** the page shows no blogchain label and no empty placeholder

#### Scenario: Type label links
- **WHEN** a reader clicks the "at the edges" type label on a post page
- **THEN** they reach `/blog/type/at-the-edges/`

#### Scenario: Blogchain label links
- **WHEN** a reader clicks the "Prompt Protocols" blogchain label on a post page
- **THEN** they reach `/blog/blogchain/prompt-protocols/`

#### Scenario: Blogchain label matches type label
- **WHEN** a reader views a post in the "Prompt Protocols" blogchain, in light or dark mode
- **THEN** the "prompt protocols" label has the same colour, size and text style as the type label, and no border, padding or background box

#### Scenario: Blogchain label hover
- **WHEN** a reader hovers over a blogchain label
- **THEN** it underlines, as the type label does, and shows no background shading

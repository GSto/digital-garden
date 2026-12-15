# Spec Delta

## ADDED Requirements

### Requirement: Tweet cards
Each tweet block in a post SHALL render as a static card showing the author's name and handle, the tweet text, the tweet's photos, any quoted tweet nested inside the card, and a link to the tweet on X labelled with its date. Rendering SHALL NOT load any script, image or other resource from X or Substack.

#### Scenario: Card contents
- **WHEN** a reader opens "the WordPressification of work"
- **THEN** the Visakan Veerasamy tweet appears as a card with "Visakan Veerasamy", "@visakanv", the tweet text, its photo, and a "Mar 31, 2023 · View on X" link to the tweet

#### Scenario: No third-party requests
- **WHEN** a reader opens a post with tweet cards
- **THEN** the page makes no request to `twitter.com`, `x.com`, `twimg.com` or `substack.com` hosts for the cards

#### Scenario: Quoted tweet
- **WHEN** a tweet block carries a quoted tweet
- **THEN** the quoted tweet's name, handle and text appear in a smaller card nested inside the outer card, with no date or link of its own

#### Scenario: Image-only tweet
- **WHEN** a tweet block has photos and empty text
- **THEN** the card shows the author, the photos and the link, with no empty text line

#### Scenario: Invalid tweet block
- **WHEN** a tweet block is not valid JSON or has no URL
- **THEN** the site build fails with an error saying so

### Requirement: Tweet card styling
Tweet cards SHALL be as wide as the text column, SHALL fit a 375 pixel wide screen without horizontal scrolling, SHALL use dark mode colours with readable contrast when the reader's system prefers them, and SHALL NOT hyphenate the tweet text.

#### Scenario: Narrow screen
- **WHEN** a reader views a post with a tweet card at 375 pixels wide
- **THEN** the card and its photos fit the screen and the page does not scroll horizontally

#### Scenario: Dark mode
- **WHEN** a reader's system prefers a dark colour scheme
- **THEN** the card's border, handle and date use dark mode colours, and its text has a contrast ratio of at least 4.5:1

#### Scenario: Text column width
- **WHEN** a reader views a post with a tweet card on a desktop screen
- **THEN** the card is the same width as the post's paragraphs

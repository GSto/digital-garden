# Spec Delta

## MODIFIED Requirements

### Requirement: Substack-only widgets
The sync SHALL drop Substack subscribe widgets and subscribe or share buttons, and SHALL turn video and embedded-post cards into plain links to their source. The sync SHALL turn each tweet embed into a tweet block carrying the tweet's URL, author name, handle, date, plain text, local photo paths and any quoted tweet.

#### Scenario: Subscribe widget
- **WHEN** a post body contains a Substack subscribe widget or button
- **THEN** the Markdown contains no trace of it

#### Scenario: Embedded YouTube video
- **WHEN** a post embeds a YouTube video
- **THEN** the Markdown contains a link to that video in its place

#### Scenario: Embedded tweet
- **WHEN** a post embeds the tweet `https://twitter.com/visakanv/status/1641721793160552448`
- **THEN** the Markdown contains a tweet block with that URL, the name "Visakan Veerasamy", the handle "visakanv", the tweet's date and text, and no "Post by" link

#### Scenario: Tweet text with markup
- **WHEN** a tweet embed's text contains HTML, such as a mention wrapped in a `span`, or HTML entities
- **THEN** the tweet block's text is plain text with the markup removed and the entities decoded

#### Scenario: Tweet with a quoted tweet
- **WHEN** a tweet embed includes a quoted tweet
- **THEN** the tweet block carries the quoted tweet's name, handle and text

#### Scenario: Image-only tweet
- **WHEN** a tweet embed has photos and empty text
- **THEN** the tweet block has empty text and its photos

#### Scenario: Tweet embed without a URL
- **WHEN** a tweet embed has no URL
- **THEN** the sync stops with an error naming the post, and changes no files

#### Scenario: Tweet link in prose
- **WHEN** a post's text links to a tweet without embedding it
- **THEN** the Markdown keeps that link as an ordinary link

### Requirement: Local images
The sync SHALL download every image a post displays, including photos attached to embedded tweets, and the post's cover image, into the site and SHALL reference the local copies, so no synced post or blog index entry loads an image from Substack.

#### Scenario: Image downloaded
- **WHEN** a post contains an image hosted on `substackcdn.com`
- **THEN** the image file exists in the site and the post's Markdown references the site path

#### Scenario: Cover image downloaded
- **WHEN** a post has a cover image on Substack
- **THEN** the cover image file exists in the site and the post's recorded cover image is its site path

#### Scenario: Tweet photo downloaded
- **WHEN** an embedded tweet has a photo hosted on `pbs.substack.com`
- **THEN** the photo file exists in the post's asset folder and the tweet block references its site path

#### Scenario: Image download fails
- **WHEN** an image cannot be downloaded
- **THEN** the sync stops with an error naming the post and image URL, and changes no files

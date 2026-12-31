# The Emela blog

Posts are Markdown files in `posts/`, and a program in Emela makes the site of them.

## Write a post

Add a file such as `posts/2027-01-my-post.md` in a pull request. Its page will be at `/2027-01-my-post/`.

```markdown
---
title: My post
author: your GitHub name
date: 2027-01-05
summary: One sentence for the list of posts
---

The text. Begin its headings with `##`: the title is the `#`.
```

All four are needed. The Markdown has headings, paragraphs, lists, fenced code, links, images
and emphasis.
Anything else, HTML as well, is shown as it was written.

### Images

Put them in a directory with the name of the post, and write the path from the post:

```markdown
![What the image shows](2027-01-my-post/diagram.png)
```

It can be a png, jpg, jpeg, gif, webp or avif file. An SVG cannot be used yet.

## See it

With Emela 0.30.0 and Node.js:

```sh
(cd site && emela pome install)
emela run site -- posts dist
npx serve dist
```

## What is where

| | |
|---|---|
| `posts/` | The posts |
| `press/` | The library: HTML for markup, Markdown, and the reader of posts |
| `site/` | The pages, in `src/page.emelx`, and the program that writes them |

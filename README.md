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

### Code

Code in a fence with a language, such as `emel`, `toml` or `sh`, gets the colors of
[beryl.vim](https://github.com/Allianaab2m/beryl.vim). It can be any
[language of Shiki](https://shiki.style/languages). Another one is shown without colors.

### Cards

A paragraph with nothing but the address of a repository, `<https://github.com/emela-lang/cidery>`, becomes
a card like a pinned one on GitHub. GitHub is asked for its text and numbers when the site is made, so they
are those of that day. If it does not answer, there is a warning, and the page has the link. GitHub does not
know Emela, so the card counts the files of Emela itself.

## See it

With Emela 0.30.0, Node.js and a C compiler:

```sh
for pome in press site build; do (cd $pome && emela pome install); done
npm ci --ignore-scripts
npx serve $(emela run build/src/site.emel)
```

A post with a mistake stops this, and it tells what is wrong. `emela run build/src/ci.emel` runs all that
the CI does.

## Plugins

A plugin makes the HTML of the blocks it knows, and brings the CSS for it. Those in the list in
`site/src/plugins.emel` are on. Without a line there, its blocks look as they do without the plugin.
`press/src/plugin.emel` tells what one is, and `press/src/highlight.emelx` is an example.

## Light and dark

The colors follow the system, and the button at the top changes them. `site/src/theme.emel` has its script,
the only one on the pages.

## Where it is served

The CI puts main on Cloudflare Workers, and each pull request from a branch of this repository on a
Preview. It needs the variable `CLOUDFLARE_ACCOUNT_ID` and the secret `CLOUDFLARE_API_TOKEN`. The domain is
in the Terraform of the account, not here.

## What is where

| | |
|---|---|
| `posts/` | The posts |
| `press/` | The library: HTML for markup, Markdown, and the reader of posts |
| `site/` | The pages, in `src/page.emelx`, and the program that writes them |
| `build/` | The pipelines, with [Cidery](https://github.com/emela-lang/cidery) |

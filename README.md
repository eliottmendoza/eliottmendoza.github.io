# eliott.studio

Personal site of Eliott Mendoza: producer, audio engineer, DSP.
Built with Jekyll and served by GitHub Pages at https://eliott.studio.

## Where things live
| To change… | Edit |
|---|---|
| a project | `_projects/<name>.md` (one file per project) |
| project photos | `images/work/<name>.jpg` |
| the about/ card on the homepage | `_data/about.yml` |
| the about/ page | `about/index.md` |
| services/ | `_data/services.yml` |
| filter categories and their colors | `_data/categories.yml` |
| social links | `_data/social.yml` |
| homepage layout | `index.html` |
| header and footer (every page) | `_layouts/default.html` |
| a project page's layout | `_layouts/project.html` |
| styles / filters | `assets/css/home.css`, `assets/js/home.js` |

## Add a project
Copy any file in `_projects/`, rename it (lowercase, dashes: `my-new-song.md`), and edit the top part:

```
---
title: "My new song"
subtitle: "mixing & mastering"
date: 2026-03-01          # used for sorting, newest first
date_label: "Mar '26"     # what's shown on the card
categories: [engineering, music]   # first one is shown on the card
image: "my-new-song.jpg"  # in images/work/
featured: false           # true = one of the 5 on the homepage
embeds:                   # optional YouTube/SoundCloud/Vimeo embed URLs
  - "https://www.youtube.com/embed/VIDEO_ID"
---

Write the description here. Blank line = new paragraph.
```
It gets its own page at `eliott.studio/work/my-new-song/`.

## Preview locally
```
bundle install          # first time only
bundle exec jekyll serve
```
then open http://localhost:4000

## Credits
Fonts: Space Grotesk and JetBrains Mono via Google Fonts.

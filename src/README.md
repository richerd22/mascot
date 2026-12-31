# The Mascot - source

`build.py` turns `content/` (markdown parts, source tables and JSON data) into the static site at the repo root.

    MASCOT_OUT=. STRICT=1 python3 src/build.py
    MASCOT_OUT=. python3 src/og.py <source count>
    python3 src/about_note.py . --slug mascot --name "The Mascot"   # /about/, footer note, then polish.py

Footnotes are `[^key]` in the parts; keys map to URLs in `content/frag/*-sources.tsv`.
Datasets (`*-mascots.json`, `*-people.json`, `*-numbers.json`) become pages, each also published as JSON.
The furry title and the hub's game (one shift inside the suit) live in `app.js` and `style.css` (`#fur`, `.suit`). Every creature on the site is invented.
`check.py` fails on dead internal links, unsourced rows and missing pages. `og.py` needs Pillow.

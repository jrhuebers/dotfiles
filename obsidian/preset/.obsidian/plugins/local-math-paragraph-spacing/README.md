# Source-aware Math Spacing

Local offline helper for this vault's `compact-display-math` CSS snippet.

In Reading view, Obsidian can turn a multi-line `$$` display into its own block whether or not the source has a blank line before/after it. CSS alone cannot reliably recover that distinction. This plugin reads the existing render context's section text/line coordinates and marks each display's two sides independently:

- no source blank line: `tight` (the compact gap configured by CSS, currently 6px with `comfortable-spacing`, otherwise 4px);
- source blank line: `paragraph` (the theme's paragraph spacing).

Therefore a paragraph break **after** an equation creates extra space below, not a matching gap above. If there is a blank line on both sides, both sides get paragraph spacing. A quoted empty line (`>`) counts as a blank line inside a callout. Fenced code, frontmatter, and inline code are excluded.

Paragraph-edge markers inspect meaningful DOM content, including text nodes. A display must actually be the first/last content of its paragraph before the corresponding outer paragraph margin is adjusted. A paragraph containing an equation in the middle retains both normal paragraph margins; its following prose is not pulled toward the next paragraph. The equation itself owns the gap only at a genuine equation/text boundary.

No source files are changed. No network, vault reads, timers, or MathJax renderer changes. Renders without reliable source coordinates are left at the CSS fallback. Live Preview retains native source blank lines and the existing compact equation padding. Horizontal alignment is unchanged.

Reopen the vault once after installation. Disable this plugin for the previous uniformly compact fallback. Disabling the `compact-display-math` snippet restores native theme margins.

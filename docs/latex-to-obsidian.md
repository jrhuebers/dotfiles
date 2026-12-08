# LaTeX conversion moved to gobsidian

The conservative plan-driven converter, synthetic tests, actual-render adapter,
full guide and assistant skill now live in
**[jrhuebers/gobsidian](https://github.com/jrhuebers/gobsidian)**.

- [Deployment and workflow](https://github.com/jrhuebers/gobsidian/blob/main/docs/latex-to-obsidian.md)
- [Exact plan schemas and limits](https://github.com/jrhuebers/gobsidian/blob/main/latex-to-obsidian/README.md)
- [Assistant skill](https://github.com/jrhuebers/gobsidian/blob/main/skills/latex-to-obsidian/SKILL.md)

```sh
gh repo clone jrhuebers/gobsidian "$HOME/gobsidian"
"$HOME/gobsidian/latex-to-obsidian/bin/latex-to-obsidian" --help
```

The former `obsidian/latex-to-obsidian/` and conversion skill copies were removed
from dotfiles; this pointer does not maintain a second implementation. Existing
`~/.local/bin/latex-to-obsidian` / `~/.local/share/latex-to-obsidian/` deployments
remain independent copies, not automatic symlinks or upgrades.

Humans still decide note boundaries and approve plans. No force/refresh mode,
research-note overwrites, automatic source fixes or restore-old-counts workflow
was introduced by the move. See [obsidian.md](obsidian.md) for the setup pointer.

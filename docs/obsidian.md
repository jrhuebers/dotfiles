# Obsidian setup moved to gobsidian

The research-note setup, local plugin code, CSS, fonts/licenses, shared notation,
compact alphabetic citation style, safe bootstrap, tests and full system guide
now live in **[jrhuebers/gobsidian](https://github.com/jrhuebers/gobsidian)**.

- [System guide](https://github.com/jrhuebers/gobsidian/blob/main/docs/obsidian.md)
- [Starter, dependencies and maintenance](https://github.com/jrhuebers/gobsidian#readme)
- [LaTeX conversion](https://github.com/jrhuebers/gobsidian/blob/main/docs/latex-to-obsidian.md)
- [Generic vault migration](https://github.com/jrhuebers/gobsidian/blob/main/docs/obsidian-sync.md)

```sh
gh repo clone jrhuebers/gobsidian "$HOME/gobsidian"
cd "$HOME/gobsidian"
python3 bootstrap.py --check
```

This file is a migration pointer, not a second setup source. The former
`obsidian/` subtree was removed from dotfiles after the standalone repository
was tested and published. Original history remains in dotfiles.

Existing vaults, deployed plugin copies and installed CLI packages are not moved
or replaced by cloning either repository. Do not bootstrap over a real vault.
The existing workstation/hub Syncthing procedure remains in
[obsidian-sync.md](obsidian-sync.md); it is separate from the portable kit.

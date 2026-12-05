# Dotfiles setup knowledge base

This file is the entry point for recreating configurations managed by this
repository. It explains how to maintain the repository knowledge base and
indexes the detailed setup documentation. Host-specific operational
documentation belongs in `~/admin-docs/`, not in this repository.

## Rules for agents

- Before making changes in this repository, run `git pull --ff-only`. If the pull cannot fast-forward cleanly, stop and resolve that first.
- After making changes, verify them, commit the intended files, and push the commit to `origin` before reporting completion. Do not include unrelated working-tree changes.
- For every software install, uninstall, or configuration change, update the relevant file in `docs/` or create one if it does not exist.
- Keep one topic per Markdown file, usually one piece of software or one configuration.
- Document installation, configuration, platform differences, important paths, verification, and removal when relevant. Keep commands copyable and distinguish the repository source from the installed destination.
- Put difficult or multi-step installation/configuration procedures in `docs/`, not in this file.
- Keep this index up to date: every Markdown file under `docs/` must be listed below with a short description.
- After making a change, verify it and update its documentation before reporting completion.

## Knowledge base index

- [`docs/admin-skill.md`](docs/admin-skill.md) — Universal, machine-aware admin skill deployment and verification.
- [`docs/arxiv-papers.md`](docs/arxiv-papers.md) — User-local arxiv-papers CLI installation, verification, library use, and removal on every supported machine.
- [`docs/device-profiles.md`](docs/device-profiles.md) — Cluster versus personal-device configuration profiles and on/off matrix.
- [`docs/git.md`](docs/git.md) — Global Git author identity and installation/query commands.
- [`docs/finder.md`](docs/finder.md) — macOS Finder new-window home-folder default, verification, and rollback.
- [`docs/ghostty.md`](docs/ghostty.md) — Workstation terminal with a light theme and steady cursor.
- [`docs/hermes-skills.md`](docs/hermes-skills.md) — Archived Hermes skills boundary, use, promotion, and removal.
- [`docs/mdformat.md`](docs/mdformat.md) — Markdown formatter installation, alias, and pre-commit configuration.
- [`docs/machine-registry.md`](docs/machine-registry.md) — Shared registry of machines, environments, hardware, uses, and public SSH keys.
- [`docs/herdr.md`](docs/herdr.md) — Herdr terminal multiplexer usage and current local configuration.
- [`docs/cloc.md`](docs/cloc.md) — Required cloc source-code line counter installation on every machine.
- [`docs/open-in-cursor.md`](docs/open-in-cursor.md) — macOS Finder service for opening files and folders in Cursor.
- [`docs/open-in-vscode.md`](docs/open-in-vscode.md) — Native macOS Finder Quick Action for opening folders in VS Code, including menu-visibility troubleshooting.
- [`docs/obsidian.md`](docs/obsidian.md) — Research-note system explained: plugins, math/font/citations, appearance, safe portable starter and troubleshooting.
- [`docs/obsidian-sync.md`](docs/obsidian-sync.md) — Syncthing-based migration of existing personal, work and research-notes vaults.
- [`docs/latex-to-obsidian.md`](docs/latex-to-obsidian.md) — Portable human-plan-driven LaTeX conversion CLI, supported syntax, renderer setup, validation and no-overwrite safeguards.
- [`docs/newfile.md`](docs/newfile.md) — Optional macOS Finder file-creation extension, Homebrew installation, activation, and removal.
- [`docs/pi-simple-web-tools.md`](docs/pi-simple-web-tools.md) — Pi web-search/fetch extension setup with Exa authentication.
- [`docs/linux-keyboard-layout.md`](docs/linux-keyboard-layout.md) — User-level Linux GNOME/Wayland XKB layout for German characters on a British keyboard.
- [`docs/macos-keyboard-layout.md`](docs/macos-keyboard-layout.md) — User-local ABC layout with direct Option umlauts, installable file, regeneration, and native verification.
- [`docs/latex.md`](docs/latex.md) — Required LaTeX/TeX Live toolchain on every supported machine, platform-specific installation, and isolated build directories.
- [`docs/latexindent.md`](docs/latexindent.md) — Optional LaTeX formatter installation, Perl/PATH troubleshooting, shared style deployment and native user configuration, global reflow defaults, and project overrides.
- [`docs/latexpand.md`](docs/latexpand.md) — Required user-local TeX Live `latexpand` installation and verification on compute clusters.
- [`docs/md.md`](docs/md.md) — Standalone `md` Markdown viewer, its replacement of Glow, installation, pager selection, and verification.
- [`docs/pi.md`](docs/pi.md) — Pi agent configuration snapshots, deployment, refresh, and verification.
- [`docs/pi-codex-subagents.md`](docs/pi-codex-subagents.md) — Pi Codex subagent model routing, background Bash defaults, and deployment.
- [`docs/hpc-dashboard.md`](docs/hpc-dashboard.md) — Required `hpc-dashboard` / `hpcd` installation on every HPC cluster, standalone repository, verification, and removal.
- [`docs/shell.md`](docs/shell.md) — Cluster Bash and personal macOS Zsh startup profiles.
- [`docs/ssh.md`](docs/ssh.md) — Personal SSH client configuration deployment and verification.
- [`docs/tmux.md`](docs/tmux.md) — tmux installation, `.tmux.conf` deployment, reload command, and key settings.
- [`docs/tiktoken.md`](docs/tiktoken.md) — User-local tiktoken CLI installation and verification on every supported machine.
- [`docs/uv.md`](docs/uv.md) — Required uv Python project/package manager installation and verification on every machine.
- [`docs/vim.md`](docs/vim.md) — Vim installation and `.vimrc` deployment.
- [`docs/vscode.md`](docs/vscode.md) — VS Code workstation settings, built-in Copilot disablement, Finder integration, TeX word wrapping, global LaTeX Workshop formatting/build defaults, project overrides, and PDF viewing.
- [`docs/yazi.md`](docs/yazi.md) — Yazi installation, native `l` → `q` shell navigation, wrapper deployment, and retired `cd-quit.yazi` plugin.
- [`docs/bat.md`](docs/bat.md) — bat installation, portable paths, usage, and platform differences.
- [`docs/zed.md`](docs/zed.md) — Zed configuration contents and symlink-based setup.

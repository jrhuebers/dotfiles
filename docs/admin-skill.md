# Admin skill

`skills/admin/SKILL.md` is the provisioning **template** for the admin skill
on every machine profile: cluster host, personal Linux GUI machine, personal
macOS machine, and personal headless server. The repository copy deliberately
contains no machine facts. During setup, create and complete a local copy with
verified facts and procedures for that particular machine. The running agent
uses that completed local skill; it must not rediscover basic machine facts on
every administration task.

## Install

For a Pi agent, copy the tracked template into the active user skill path:

```sh
mkdir -p ~/.pi/agent/skills/admin
install -m 0644 ~/dotfiles/skills/admin/SKILL.md \
  ~/.pi/agent/skills/admin/SKILL.md
```

Then complete `~/.pi/agent/skills/admin/SKILL.md` **on that machine**:

1. Ensure `~/admin-docs/` exists and create `~/admin-docs/INDEX.md` as its
   index. Link the machine's relevant local administration documents; update
   this index whenever those documents are added, renamed, or removed. If the
   machine has the older `~/admin-docs-map.md`, preserve its useful content in
   `~/admin-docs/INDEX.md`, repair any links affected by the move, update local
   references, and replace the old map with a short compatibility pointer only
   after verifying the migration.
2. Replace all bracketed template fields with verified platform, role,
   package/service, network, storage, and local-documentation facts. The local
   documentation path in the completed skill should point to
   `~/admin-docs/INDEX.md`.
3. Keep only the shared-cluster or personal-device/server section that applies.
4. Add the machine's safe operational boundaries, routine checks, and rollback
   procedures. For a shared cluster, explicitly distinguish substantial or
   intensive workloads that must use the site's approved scheduler or compute
   platform (for example, Slurm or Run:AI) from short lightweight operations
   that can use an existing user-owned allocation or workload. Verify the
   actual platform; prohibit intensive work on the shared login node and
   avoid nested job submissions for routine tasks.
5. Remove the provisioning-template notice and change the front-matter
   description to describe the completed local skill.

Do not overwrite a completed local skill with the template during a normal
repository refresh, and never copy the completed host-specific skill back into
this repository. If another agent runtime uses a different active-skills path,
copy and complete the same template there according to that runtime's
documentation. Do not install any skill from `hermes-skills/`; it is a
reference archive. See [`hermes-skills.md`](hermes-skills.md).

For institution-managed macOS workstations, use the macOS device profile but
record institutional ownership, MDM presence, and unknown privilege/VPN/backup
policies explicitly. Do not call the machine personally owned just because
the profile is named personal. Check hardware rather than relying on a model
name supplied informally; retain system security and management controls.

## Local documentation layout

Use `~/admin-docs/INDEX.md` as the canonical local administration entry point
and reference it from the completed skill. Link topic-specific procedures,
billing references, and diagnostics there; do not list backup artifacts as
current guidance. If an older `~/admin-docs-map.md` exists, preserve it as a
short compatibility pointer to the index rather than maintaining two maps.

Keep the skill focused on durable machine facts, routing, and safety boundaries.
Keep frequently changing details, such as numeric tariffs and effective dates,
in one authoritative local topic document, linked from the skill and index.
Separate current instructions from dated troubleshooting history; mark
superseded observations explicitly rather than silently treating them as live
state. These local files are not copied back into the portable repository.

Before refreshing an existing setup, back up the completed skill and affected
local documents and record exact restore and verification steps. Merge
applicable template improvements rather than reinstalling the template over
the completed skill.

Restart or reload the agent runtime after completing or changing its skill.
In Pi, use `/reload`, then `/skill:admin` to load the updated instructions;
no host service restart is required for a skill/documentation-only change.

## Verify

Confirm that the completed local copy has no bracketed template fields, names
the correct machine profile and operating system, records the local
administration-documentation location, and contains only applicable
role-specific boundaries. Verify that `~/admin-docs/INDEX.md` exists, its local
links resolve, any legacy map points to it, and the skill identifies the site's
actual compute workflow rather than assuming Slurm. Check that current guidance
is distinguishable from history and changing facts are not duplicated across
files. Review it after any material change to the machine or its operational
procedures.

[`device-profiles.md`](device-profiles.md) tells the setup agent which
repository settings and software apply to the machine. The completed local
admin skill supplies the durable machine facts used during routine work.

## Removal

Remove only the completed local copy when the active runtime should no longer
load this skill:

```sh
rm ~/.pi/agent/skills/admin/SKILL.md
```

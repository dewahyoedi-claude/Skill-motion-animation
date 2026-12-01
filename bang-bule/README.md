# Bang Bule & Friends (skill: `bang-bule`)

Everything for LifeToon Daily videos starring **Bang Bule** and his friends lives in this folder.

- `SKILL.md`: the skill instructions (name `bang-bule`)
- `lib/`: the code-drawn characters, outfits and backdrops
- `scripts/`: renderer, cast sheet, narration tools, music generators, mixer
- `templates/episode/`: starter episode to copy
- `references/`: characters, pipeline, channel rules, past episodes
- `assets/cast_sheet.png`: every character at a glance

## Use it as a Claude skill
Copy this folder into a skills directory, for example:
```
cp -r bang-bule ~/.claude/skills/bang-bule          # personal
cp -r bang-bule <project>/.claude/skills/bang-bule  # one project
```
Or zip the folder and upload it as a skill on claude.ai.

## Quick test
```
node scripts/sheet.js /tmp/cast_sheet.png
node scripts/render.js templates/episode stills 30,200
```

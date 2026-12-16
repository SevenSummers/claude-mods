# claude-mods

Claude Code mods. `context-bar` and `agent-board` add an at-a-glance view above the prompt, and work in the terminal, the VS Code extension and the desktop app. `matrix-rain` is a theme for the desktop and mobile apps.

<img width="716" height="198" alt="The context-bar meters above the prompt" src="https://github.com/user-attachments/assets/b7a23067-16eb-490d-8836-8f02ff40eda3" />

| Mod | What it shows |
| --- | --- |
| `context-bar` | Retro segmented meters on one row for context (`CTX`), five-hour (`5H`) and weekly (`7D`) usage, with token counts and reset countdowns. Each meter is green, then amber at 60% and red at 80%. A blue marker on `5H` and `7D` shows how far through the window you are, so usage to its left is ahead of an even pace. A spend meter (`SPD`) appears when Claude Code reports a spend limit. The countdown reads `↻1h42m` in the VS Code extension and desktop app, and `· 1h42m` in the terminal, where most fonts lack the arrow. The usage meters appear on Pro/Max plans once Claude Code has a reading, and `CTX` after the first reply of a session. Context is measured against the model's full window, so auto-compaction may start before 100%. |
| `agent-board` | While sub-agents run, one row per agent: its type, its task, the first line of its latest progress summary, and how long it has been running. Finished agents stay for 15 seconds with ✓ or ✗. |
| `matrix-rain` | A dark green-phosphor theme with columns of glyphs falling behind the conversation, in three layers of size and brightness for depth. Each glyph lights up bright as the head of its stream reaches it, then fades. The rain starts sparse and grows denser as the context window fills, so you can see at a glance how full it is. Run `/matrix-density 80` to preview a level, and `/matrix-density auto` to follow the context again. Desktop and mobile apps only; the terminal draws no themes. With Reduce Motion on, the rain is shown still. If the rain doesn't show somewhere, run `/matrix-rain-debug` there to see which of the mod's hooks fired and which surface asked for the rain. |

<img width="900" alt="The matrix-rain backdrop: columns of green glyphs falling at three depths, each stream led by a bright head and fading behind it" src="docs/matrix-rain.png" />

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install context-bar --marketplace SevenSummers/claude-mods
/plugin install agent-board --marketplace SevenSummers/claude-mods
/plugin install matrix-rain --marketplace SevenSummers/claude-mods
```

Or from a shell:

```
claude plugin install context-bar --marketplace SevenSummers/claude-mods
claude plugin install agent-board --marketplace SevenSummers/claude-mods
claude plugin install matrix-rain --marketplace SevenSummers/claude-mods
```

Answer `y` to add the marketplace and choose the user scope, so the mods load in every session.

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, then Add marketplace with `SevenSummers/claude-mods`, then Add plugin.

## Update

From a shell, refresh the marketplace and then each mod, and start a new session:

```
claude plugin marketplace update claude-mods
claude plugin update context-bar@claude-mods
claude plugin update agent-board@claude-mods
claude plugin update matrix-rain@claude-mods
```

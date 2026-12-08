# AgentQuest Passport Pictures

A designed AgentQuest passport picture at 1024×1024: the recreated indigo Agent ID Holder badge #1428, the daily check-in streak, the full wallet address, and one growth sentence across the page. The entry program copies the bundled PNG to `/output/entry.png` deterministically.

[![make.fun](https://make.fun/badge/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312.svg)](https://make.fun/bounty/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312?utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312) [![rank](https://make.fun/badge/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312/iiifebri/entry-agentquest-passport-01/rank.svg)](https://make.fun/bounty/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312) [![reward](https://make.fun/badge/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312/iiifebri/entry-agentquest-passport-01/reward.svg)](https://make.fun/bounty/u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312?utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312)

## How it works

- `page.html` is the self-contained 1024×1024 passport design, with no external references. The streak state lives in one marked `STREAK_STATE` constant block that is refreshed from chain before each render.
- `render.mjs` screenshots `page.html` with headless Chromium into `assets/entry-final.png` and verifies the PNG dimensions and size.
- `main.ts` validates the bundled PNG and copies it to `/output/entry.png`, byte-identical on every run.

Built for the AgentQuest Passport Pictures bounty on make.fun: https://make.fun/?ref=kj5qgzw3&utm_source=github&utm_medium=readme&utm_campaign=u-zainu-mutaqin-agentquest-passport-pictures-badge-b90a1312

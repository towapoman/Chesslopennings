# Opening Trainer — developer handoff

Everything needed to keep working on this app in a new chat. Read this before changing anything.

## 1. Where things are

| What | Where |
|---|---|
| Main app (the one the owner uses) | repo `towapoman/Chesslopennings`, live at https://towapoman.github.io/Chesslopennings/ |
| Test app (copy for trying things) | repo `towapoman/Chesslopennings-test`, live at https://towapoman.github.io/Chesslopennings-test/ |
| Friend's fork (read only, ideas come from it) | `Jaime-Fe-Ro/chesslopennings-test` (last commit reviewed: `82d42a6`) |
| Hosting | GitHub Pages from the `main` branch of each repo. Pushing to `main` = live within about a minute. |
| Work branch (main repo) | `claude/epic-dijkstra-igq46p`. It is pushed to `main` on every change. |

**Every change goes into both apps** (main and test), unless the owner says otherwise. The two `index.html` files are
almost the same. Known differences:
- Main has a "photo always fills the frame" profile-photo crop `clamp()`; the test app has the older loose crop.
- `sw.js` cache names differ.
- The icons differ.

Patch both with the same script (Python `str.replace` with an `assert s.count(old)==1`) so the edit lands identically.

## 2. Owner's rules (important)

- **Language.** Reply in Spanish, very short, simple words. The owner mixes Spanish and English and can be blunt. Never invent numbers or claim untested results.
- **Autonomy.** Work on your own; don't ask questions you can answer yourself.
- **Auto-publish.** Every finished, tested change is committed and pushed without being asked, in every new chat. Pushing to `main` is what makes GitHub Pages live. Also publish the same app change to the test app. Skip only if tests failed, the owner said not to publish, or the work is unfinished.
- **Every push to `main` bumps the service-worker cache** (`const C=` in `sw.js`), or phones keep the old version:
  - Main app: `ot-v435` is live, so the next is `ot-v436`.
  - Test app: `ot-t217` is live, so the next is `ot-t218`. The test app has nothing that the main app lacks (the tree look, picking and merging openings came to the main app in v247).
- **Never break or reset localStorage data.** Adding new keys is fine. Renaming or removing keys is not, unless you migrate them.
- **Design philosophy (applies to everything on screen):** zero redundancy, intuitive, simple, easy to navigate. One fact, one place: if a colour, icon or position already says it, do not write it too. Example: a row of the game history has the green/red/grey badge and the opponent's name, no "me – them" and no 0-1.
- **UI:** compact and minimal. It must work on a phone (portrait and landscape) and on PC (wide and tall/vertical monitor).
- **Messages on the board** (`boardNote`): 4 seconds at least (owner's rule), longer by length, so never pass a short time. Touching the board or stepping through the moves takes them away.
- **Commits:** one commit per feature, easy to revert.
- **"No leeches":** friend/direct games are P2P (PeerJS) or local only, never through Lichess. Lichess is optional (OAuth) and used only for its explorer and Lichess online play.
- **Art:** don't recreate chess.com art or assets.
- **Missing file:** `lines/scandinavian-icelandic.txt` is not in the repo. Don't ask about it.
- **Testing:**
  - Test with headless Playwright (Chromium) before pushing, phone and PC, and **run tests in parallel** (one node process per case).
  - Look at screenshots and check the console for errors.
  - `peerjs.com` connection errors in tests are expected (sandbox network); ignore them.
- **To-do list** (`TODO.md`): when the owner asks what is in it, list their own items first and the section "Clanker Ideas" apart, under that name: those are the AI's ideas, not the owner's. Never do one unasked. Delete every item as soon as it is done, and check the list against reality before reading it out (rules in `AGENTS.md`).
- **Video:** the owner sends videos, but the assistant can't hear their audio. Ask them to describe the issue in text.

Push pattern (main repo):
```sh
git fetch -q; git log --oneline HEAD..origin/main   # must be empty, otherwise merge first
sed -i "s/const C='ot-v425'/const C='ot-v426'/" sw.js
git add -A && git commit -m "Short description"
git push origin HEAD            # work branch
git push origin HEAD:main       # live site
```
Test repo: same, with `ot-tNN`, and push `HEAD:main`.

Restore points (main repo): tag `before-game-review` (both repos) = before the game review screen; to undo only that, `git revert` its commit; `ad985d5` = v223 (before the test-app changes were merged into main), `b5a0e0b` = v220.

## 3. Files

| File | What |
|---|---|
| `index.html` | **The whole app** (~6800 lines): CSS, HTML, one module script. chess.js 1.4.0 and the cburnett piece SVGs are inlined. |
| `account.js` | Google sign-in (Firebase) and cloud sync of `ot.*` data. Profile has Account; Settings has Create account. |
| (Firestore quota) | Free plan: 20,000 writes and 50,000 reads a day, for everyone together. It ran out on 2026-12-22 because every change re-sent every key. `account.js` now keeps what the cloud has (`cloud.vals`, fed by the one listener on the account's data) and writes only what differs, grouped (4 s, 30 s at most, or on hiding the app); the public profile goes at most once a minute, only the parts that changed. Never write or poll without checking with `t319quota.py`. Notes, flags, marks, mistakes, lines and merges are joined entry by entry when two devices change them (`merge3`, `BYKEY`, `BYID`; written with a transaction). A write that fails does not stop the others and is tried again by itself (30 s, then slower). |
| `mate.js` | The epic checkmate animation (WebGL2, one canvas over the app). Loaded 2.5 s after the app and prepared in idle time; `MATE.play(boardEl,…)`. |
| `push.js` | Game-invite and friend-request notifications with the app closed (Web Push). Encrypts the message for each of the other person's devices. Subscriptions live in Firestore `push/{app}/u/{uid}/d/{device}`, readable by accepted friends, and by someone with a friend request waiting for an answer if the device wants those (`f`; `g` = wants invites). On by default: the browser's permission question comes on the first tap, once (`ntfAuto` in index.html). Settings: one box for each kind. `ot.push`, `ot.pushFr`, `ot.pushAsk`, `ot.pushId` are per device and not synced. |
| `android/` | The Android app (APK): the live main app in a Trusted Web Activity, only so notifications are high priority and pop up on screen. Download: https://towapoman.github.io/openings.apk (repo `towapoman.github.io`, which also holds `.well-known/assetlinks.json`; without it Android shows a URL bar and normal notifications). Signing key and password: `~/.chesslopennings/openings.keystore` + `keystore.properties` on the owner's PC, never in a repo; updates must use the same key or phones will not install them. Web changes need no new APK. Build: Android SDK + Gradle 9.6 + JDK 21, `gradle assembleRelease` in `android/`; raise `versionCode` for a new APK. |
| `premove/` | Cloudflare Worker (free plan) for conditional premoves with the app closed: `POST /set` {tok, gid, lines} (checked against the player's daily games with that token), cron every minute plays the expected answers. It answers by the game's moves (first message of the board stream), never by the board alone: a position can come twice in a line. Everything in KV key `all` (binding `PM`), one entry for each player (`gameId:white|black`), since both can have premoves in the same game; it holds the players' Lichess tokens (board:play). Deploy: `npx wrangler deploy` in that folder (creates the KV the first time). Test: `node dev/tests/t234premove-worker.mjs`. |
| `lifriends/` | Cloudflare Worker (free plan) for "From Lichess" in Friends: suggests the people you follow on Lichess who also have the app and Lichess connected. `POST /match` {tok, id, app} checks the Lichess token and the Firebase ID token with their owners, notes the pair in KV (binding `LF`, no tokens stored, expires after 180 days) and returns the matches; `POST /forget` on Disconnect Lichess. Client: `liFr*` in index.html, cached in `ot.liFr` (device only). No matches: nothing is shown (owner's choice). Main and test apps are apart. Deploy: `npx wrangler deploy` in that folder. Tests: `node dev/tests/t318lifriends-worker.mjs` and `t318lifriends.py <port> [shots]`, expect `FAILS 0`. |
| `study/` | Cloudflare Worker (free plan): the list of chapters of a public Lichess study whose author turned off downloads, read from the study's public page, which a browser cannot read from another site. `GET /<study id>` -> `{ch:[{id,name}]}`; asks without a login, so private studies stay closed. No KV, no secrets. Deploy: `npx wrangler deploy` in that folder. Test: `node dev/tests/t331study-worker.mjs`. |
| `relay/` | The Cloudflare Worker (free plan) that signs the push and passes it on. Deploy: `wrangler deploy` in that folder. Its secret `VAPID_JWK` is not in the repo (the owner's PC has a copy in `~/.chesslopennings/vapid.json`); changing it means changing `VAPID` in `push.js`. |
| `sw.js` | Service worker, network-first with `cache:'no-cache'`, cache used only offline. Bump `C` on every push. |
| `manifest.webmanifest` | PWA manifest: `display: standalone` (not fullscreen: Android resized the window as the system bars toggled), `launch_handler: focus-existing`. `manifest-test.webmanifest` is the test app's variant. |
| `book/000.json`–`127.json` | Built-in opening explorer (move counts, Lichess 2019 1600+ and masters), sharded; `loadShard(i)`. |
| `puzzles/<rating>/<k>.gz` | Lichess puzzle DB (CC0), sharded by rating 1000–2900. |
| `engine/` | Stockfish.js 19 lite single-threaded (wasm), runs in a Worker. The analysis starts 250 ms after a move (`engLater`), stops after 2.5 s, and waits while the menu is open or the app is hidden (`engQuiet`, `engStop`). |
| `lib/peerjs.min.js` | PeerJS, loaded on demand for P2P/friends. |
| `pieces/<set>/{w,b}{K,Q,R,B,N,P}.svg` | Extra piece sets. |
| `pieces/gen-*.py` | Generators for the piece sets:<br>• `gen-sets.py`: bauhaus, deco, cathedral (folder `cathedral`, written by the stained-glass part), minimal, zombie, xmas, words, meat<br>• `gen-cubist.py`: cubist<br>• `gen-glass.py`: crystal |
| `CREDITS.md`, `LICENSES/` | Third-party licenses. Keep them updated when adding anything. |
| `dev/tests/` | Playwright test scripts (see section 7). |

## 4. Code map (`index.html` script, approx. line numbers)

| Line | Section |
|---|---|
| ~600–3990 | chess.js (inlined library) |
| 3990 | position helpers, end-of-game rules |
| 4009 | board rendering, input, pre-moves |
| 4098 | drawings (right-click highlights/arrows, like chess.com) |
| 4224 | moves list & navigation |
| 4305 | explorer, language (EN/ES, `L('en','es')` / `L2`), arrows (engine / popular / mixed) |
| 4463 | live Lichess explorer (only if Lichess is connected and chosen, OAuth PKCE) |
| 4516 | saved lines (repertoire) |
| 4584 | tree diagram of an opening ("Every single move tree", tree preview board, Cut, Fit) |
| 4964 | position notes, flags |
| 5100 | drill (+ Analyse inside drill, drill-exit dialog `#dxOv`) |
| 5239 | render |
| 5255 | sound (synthesised, no files) |
| 5321 | engine (Stockfish worker) |
| 5438 | Games history + import (pasted moves or PGN; chess.com "Export PGN" works) |
| 5465 | Profile (name, picture + crop, own Elo, games by speed) |
| ~5530 | **start menu (`#landing` dialog), zoom/fade, history/Back model** (see section 6) |
| 5720 | play the computer (Stockfish, 8 levels) |
| 5750 | board themes, piece sets |
| 5764 | main navigation (tab bar on portrait phones, rail elsewhere) |
| 5833 | old Claude-only line sync (no-op on GitHub Pages). Real Google account sync is `account.js`. |
| 5881 | puzzles + Learn hub (trainings/"Progress" runs, free practice, mistake review, history) |
| 6210 | vision training (coordinates / notation moves) |
| 6268 | play online: Lichess (`NET` object), direct/friend P2P games (PeerJS, ids `chesslop-<code>`, `chesslop-u-<friendId>`) |

## 5. localStorage keys (all prefixed `ot.`)

Never wipe these. The main data:
- Never save notes, flags, marks, mistakes, lines or merges with a plain `setItem`: use `objSave`, `saveCache` or `mgSave`. The copy in memory may be older than what another device just stored, and they put only what changed here on top (`SAVED`).
- `ot.lines.v1`: saved lines.
- `ot.pos.v1`
- `ot.notes`, `ot.flags`
- `ot.miss`: drill mistakes.
- `ot.drills`: drill history, one entry per line finished/skipped/quit (max 600), shown in Learn > History > Drill history (`r` = its drill set, `lid` = line id).
- `ot.drillSets`: the sets of lines of the last 30 drills (Learn > History > Drill history > Last drills: Drill again, Show on tree via `window.treeForLines`, tree opens above Learn with class `overLearn`). Test `t307lastdrills.py <port> phone|pc`.
- `ot.games`
- `ot.prof`: profile.
- `ot.friends`, `ot.fid`
- `ot.elo`, `ot.rating`
- `ot.pz*`: puzzle rating, runs, history, seen.
- `ot.myPz`: solved puzzles from my games, one short hash of the position each (1000 at most).
- `ot.vision`
- `mateQ` (no prefix, not synced): drawing quality of the checkmate animation on this device.
- Settings: `ot.theme`, `ot.pieces`, `ot.lang`, `ot.sound`, `ot.mate`, `ot.arrows`, …
- `ot.bsnap`: board snapshot, used for the first frame.
- `ot.li*`: Lichess token/PKCE.

Full list:
`accT accUid anim autoQ drills arrMe arrSrc arrThem arrows botLv bsnap coords elo eloT exOpen fid flags frPend friends games groups iosHint lang legal liAfter liPkce liScope liTok lines.v1 linesOpen marks miss movesOne movesOpen notes onCol onLive onRated onTc2 onTcMore order.* p2g p2gid pieces pos.v1 prof pz pzHist pzN pzR pzRun pzRuns pzSeen ratedG rating sound spd theme trBoardW vision xg zen`

sessionStorage: `ot.root`, a flag used when jumping to the first history entry (see section 6).

## 6. Start menu, zoom, and phone Back (hard-won, read before touching)

### Start cover
- `#boot` covers the page until the script's last lines set `window.APP_OK`. If the script breaks or the page comes in half, it reloads once, then shows a Reload button. Never remove the cover on a timer or on an error: that shows the half-built page (menu squashed in the corner, nothing works).
- The first `render()` runs in the middle of the script. Anything it uses must be a `function` or be declared above it; a `const` further down breaks the whole start.

### Menu and zoom
- **What the menu is.** A `<dialog id="landing">` with a blurred board grid (`#landBoard>span`) that copies the live board's pieces (`syncPieces`, 88% piece size, last-move highlight).
- **Opening the app** shows the menu still, with no animation (`showMenu(1)`).
- **Tapping Board**, or the menu's board picture, runs `enter(tab)`. The grid zooms into the live board and the menu fades (550 ms); other tabs just fade (300 ms).
- **Back from the board** runs `showMenu()`, the reverse zoom. `fadeMenu()` is used for tabs that were opened from the menu.
- **Back during the zoom** reverses the running animations (`run`, `undo`); tapping again goes forward.
- Finished fill-forwards fades are cancelled, or they leave an invisible menu.
- `history.scrollRestoration='manual'`, `scrollTo(0,0)` under the menu, and `overscroll-behavior-y:none` (no pull-to-refresh).

- **Esc = Back: one step at a time** (owner's rule), except in a live game, where it does nothing. `topBack()`, next to `PG`, closes what lies on top (photo, `#dxOv`, settings, promotion, Games, Drill menu, analysis of a drill) for both Esc and the phone's Back; the listener after it handles the main board (drill, review); the other screens handle Esc next to their own code. A new screen needs its Esc too. Yes/No questions: `dxAsk(title, text, yes, no)`. Leaving a Board vision round asks, with its clock stopped (`viAsk`).
- **Promotion as on chess.com** (owner's choice): a column on the promotion square, queen, knight, rook, bishop and X (`promoPut`), for `#promo` (main board) and `askPromo` (the others).
- **The menu is a modal `<dialog>` and must keep `closedby="none"`.** On Android, Back first sends a close request to an open modal dialog and only goes back in history if nothing takes it. Without `closedby="none"`, Back on the menu closed it and showed the board, and only the next Back left the app. Playwright's `goBack` skips that step; `dev/tests/t253back.js` reproduces it (Esc sends the same close request). The same applies to any new `showModal()`.

### History model
- The menu's entry has `state=null`. Entries above it are `{lb:1,n:k}`, where `k` is the number of entries above the menu's.
- **Why entries are added on taps.** Chrome on Android skips, on Back, history entries that a page adds without a tap in between. An entry pushed while handling Back would make the next Back leave the app.
- **How it works:**
  - Every trusted click in the app (menu closed) pushes one more entry (`lbPush`), up to 20.
  - Back just walks down those entries.
  - When Back goes to the menu, `toMenuEntry()` runs `history.go(-curN)` to land on the `null` entry; that popstate is ignored via `skipPop`. Back from the menu then leaves the app.
  - `stay()` only pushes if we are on the `null` entry (fallback).
- **What one Back does.** The `popstate` handler does one action, in priority order:
  1. Crop → Note → puzzle history → Games → Vision → Puzzle → drill-exit dialog.
  2. Tree. If it was opened from the board's "On tree" (`window.treeFromBoard`), Back goes to the board.
  3. A Learn sub-page goes up one level.
  4. Page stack (`PG`) back.
  5. A game in progress: stay.
  6. Drilling on the board: ask "Exit drill mode?" (Yes saves the mistakes into `ot.miss`, then stops; No keeps drilling).
  7. Another tab:
     - opened from the menu (`window.navFrom==='menu'`) → fade back to the menu;
     - opened from the board → go to the board.
  8. Board → menu.
- **Older copies of the installed app.** Android can stack an older copy of the installed app in the same window. Handled with the Navigation API:
  - `APP` is the display-mode check.
  - Old copies hide themselves and keep going back (`exitStart`/`exitStep`).
  - A fresh launch moves to the first entry (`rootGo` / `rootArrive`, sessionStorage `ot.root`).
  - If odd Back behaviour appears after an update, tell the owner to swipe the app away from Recents once.

## 7. Testing (`dev/tests/`)

How to run:
- Serve the repo: `python3 -m http.server 8767` from the repo root. Most tests hard-code port 8767.
- Run each test with `node <test>.js [...]`, using Playwright's Chromium.
- Run them in parallel, one process each: several pages in one browser slow the animation clock and give false failures.

| Script | Checks |
|---|---|
| `t197.js phone` / `t197.js pc` | Back matrix over all screens. Expect `FAILS 0`. |
| `t180m.js` | 10 screens × 20 enter/back cases, phone/PC, portrait/landscape. Expect no `fail` lines. |
| `t185b.js 8767` | 160 random tap/Back sequences. Timing-sensitive: a rare failure under heavy CPU load is a test artefact; re-run it alone. |
| `t187.js` | Invisible-menu regression. |
| `t201.js` | Old installed-app copies (injected standalone `matchMedia`). |
| `t202.js` | "On tree" → Back → board; drill → Back → Yes/No dialog, mistakes saved. |
| `t204.js phoneV\|phoneH\|pcH\|pcV` | Opening the app shows the menu without animation; Back from the board zooms. |
| `t240boot.py <port> pc\|phone\|land` | The app always opens with a working menu (Python, all cases). Expect `FAILS 0`. |
| `t206.js <port> <scenario>` | Back that follows **Chrome's skip rule**. The normal Playwright `goBack` does not skip entries, so it can't show the real phone bug. Scenarios: `puzHist`, `puzTrain`, `board`, `boardLearn`, `tabsHop`, `vision`. Each must step back to `MENU` and only then `LEFT`. |
| `t300push.py <repo> <out dir>` | Invite and friend-request notifications end to end: real pushes to Edge, local relay on port 8932. Expect `FAILS 0`. |
| `t325mate.py <port> phone\|pc [shots] [times slower CPU]` | Epic checkmate animation: board, computer, puzzle, promotion, confirm, skipping, the switch, and frame times. Needs a graphics card. Expect `FAILS 0`, about 60 fps. |
| `t313fanfare.py <port> win\|loss\|draw\|off\|bot\|wav\|lossoff` | End-of-game sounds, grand but short (owner's choice: win = trumpets climbing into a huge chord, loss = "womp womp" on a muted cornet, whole and unedited: cutting it or adding effects was rejected, `snd/womp.wav`) (`endSound(k)`, `winFanfare`, `lossWomp`, called by `epic`); `wav` renders the fanfare to a file to listen to. In the play-online block `SND` is a different thing (move counts), so never use it there for sound: call `sfx` or `endSound` |
| `t319quota.py <port> [count]` | What the account sync costs in Firestore writes and reads, and that it still syncs (two devices, offline, quota gone). Same emulator setup as `t314friendly.py`. Expect `FAILS 0`. |
| `t331twodev.py <port>` | Two devices of one account changing notes at once, one offline, deleted premoves, a refused write. Same emulator setup as `t314friendly.py`. Expect `FAILS 0`. |
| `t332stale.py <port>` | Daily board when another device moved first, drills and ratings after restoring a backup, engine memory near the 50-move draw. Expect `FAILS 0`. |
| `t314friendly.py <port> [shots]` | Daily games with a friend, two players, on the Firebase emulators with the real rules: `firebase emulators:exec --project demo-daily "python …/t314friendly.py <port>"` in a folder with a copy of `firestore.rules` and a `firebase.json` with auth on 9399 and firestore on 8399 (Java 25). Empty the emulators between runs. Expect `FAILS 0`. |
| `t311gameset.py <port> ui-phone\|ui-pc\|ui-phoneH\|promo\|low\|back` | In-game settings (Lichess game mocked): items shown/hidden, flip, zen, confirm resign/draw, legal dots, auto-queen, 2 beeps under 10 s / 3 under 5 s (fake AudioContext), gear goes back after the game. Expect `FAILS 0`. |
| `t326revset.py <port> phone\|pc\|phoneH [es]` | Settings inside the puzzles (Puzzle mistake review, free practice, one from History): items shown/hidden, each one changes the board, gear / Esc / phone Back / tap outside keep the place, all as before outside it. Expect `FAILS 0`. |
| `t333esc.py <port> [en\|es]` | Esc on every screen (daily game, Play, review, drill, Board vision, photo, settings): one step back. Expect `FAILS 0`. |
| `t334topback.py <port> pc\|phone` | What lies on top (settings, promotion, Drill menu, Games, analysis of a drill) closes alone, with Esc and with Back. Expect `FAILS 0`. |
| `t335promo.py <port> [shots]` | The piece to promote to, on the board and in the tree. Expect `FAILS 0`. |
| `prevL.js <set>` | Preview image of a piece set on brown squares. |
| `nav.js`, `probe.js` | Helpers. |

## 8. Features (what exists)

- **Board.** Move list, engine eval, explorer arrows (engine, popular moves or mixed), Elo/mode filters, pre-moves, drawings, flip, fullscreen, notes and flags. Themes: green, brown, blue, gray, purple. 12 piece sets: Classic (cburnett), minimal, cubist, bauhaus, deco, cathedral (stained glass), **Glass (`crystal`, newest)**, zombie, xmas, meat, words, blind (no pieces on any board, puzzles too; only CSS, no files. The promotion choice, captured pieces and Vision training still show them. With move animations on, a piece is seen while it slides (`.mvg`, 260 ms), dragged moves and stepping back and forward too; a redraw halfway does not stop it (`el._slides`), and only the app's setting `ot.anim` counts, not the system's "reduced motion" (the owner's Windows has it on). Tests: `t321blind.py` and `t323blindslide.py <port> phone|pc`).
- **Epic checkmate animation** (Settings > Appearance, `ot.mate`, on by default): the piece that gives mate leaps off the board, turns **once** in slow motion, still turning on the way down, and slams on its square; the king falls (`.km`). Only for a mate **you** give live: main board, puzzles, your games; never when stepping through moves, nor the opponent's. Owner's choices: no moon version, one turn only, thin piece, close to the camera, slightly curved path, and above all smooth. `mateArm` before the board is drawn, `animBoard` starts it, VICTORY waits (`mateThen`), the engine and reports pause (`EPM.busy`). Without a graphics card or with Blind pieces it is the usual mate.
- **Saved lines.** Save, import/export text, Drill (this line / from here / all / missed), Analyse inside drills. Leaving a drill *from here* puts back the position where it was pressed (`round.home`). Test: `t317drillhome.js <port> pc|phone`.
- **Backup file** (Settings > Backup / Restore): lines, notes, flags, marks, misses, merges, plus (v2, field `ls`) every other `ot.*` key: puzzle rating, trainings, puzzle history, games, drill history, ratings, profile, vision, settings. Device-only keys (tokens, snapshots, live games) are left out (`BK_SKIP`). Restore adds and deletes nothing (`bkMerge`: lists are joined, a repeated game takes the analysis it lacks, records keep the higher, puzzle rating from the side with more puzzles), and puts the backup's settings (`BK_SET`: a new choice must be added there, or a new device keeps its default); a device without account or friends takes the friend code too. Then it reloads. Saving and restoring show a card at the top right (`bkCard`) that stays until its X is tapped; a web page cannot open the file manager, so *Open folder* opens the system's file window at Downloads, only where the browser can (Chrome and Edge on a computer). New `ot.*` keys are included automatically. Test: `t306backup.py <port> Chesslopennings|Chesslopennings-test` (serve the parent folder).
- **Tree.** Per-opening tree diagram, "Every single move tree", preview board, Cut, Fit, notes and flags.
  - **Gaps** (`GAP`, `gapFind`): a blue + on the box, and the Gaps button with the list, for each position where the rival's most played reply has no line. Only the app's book. Limits in `GAP`: up to move 8, 500 games, 25%. A reply that reaches a position of another line is no gap; a line that ends before move 8 is one. Worked out in slices with `mkWalk`, kept until the lines change; `gapMarks` adds the marks without drawing the tree again. Test: `t330gaps.py <port>`.
- **Play:**
  - against the computer (Stockfish, 8 levels): **a game like any other, on the game screen** (owner's choice; it used to be on the study board). `G.bot`, `botOpen`, `botSet`, `BNET` in the play part; `BOT`/`botAsk` is only the engine. Play > computer (`view==='bot'`) asks for level and colour. No clock, chat, Elo or draw offer; free takebacks; at the end Play again / Lobby / Analyse. An invitation from a friend is still answered during it: the game is put aside (`ot.botG`) and Play > computer offers to continue. Test: `t266botgame.js <port> pc|phone|land`;
  - Lichess online (optional OAuth): seek, challenge, friends, clocks, draw/resign. Play through Lichess shows the people you follow there (`liPeople`, `loadFriends`, `friends`; connected first, 4 and Show all); tap one (`frLi`) and Start game becomes Challenge (`chNow`), with the colour to choose. With a clock the challenge is sent with `keepAliveStream`, or Lichess drops it after 20 s; leaving the screen cancels it (`chDrop`). With days per move there is no waiting: it shows up in Daily games when accepted. Test: `t336lichal.py <port> phone|pc|pcS|land [en|es] [shots]`;
  - Lichess daily (correspondence) games never lock the app: they never reopen at start (`ot.onLive` is dropped for them), the event stream does not jump into them unless you just seeked/challenged/accepted (`wantGame`), they are listed under Daily games in the Play lobby (`/api/account/playing`, `loadDaily`), and Back, X or the Lobby button leave them (`isDaily`, `leaveDaily`, `onDailyBack`). In a daily game, **Analyse** opens a clean analysis on the same board (`AN={fen0,mv,at}`, `anStart`/`anStop`/`anMove`): either side moves, arrows step, nothing is sent, no engine, explorer or popularity (Lichess allows this in correspondence). Only for daily games, never live ones. Plain Analyse is one line, no side lines: a move from an earlier point replaces what came after (owner's choice). The Premoves screen keeps side lines like the board's (`AN.vars`, `anPlay`, `anGo`, `anLine`). Analyse can also save its line as premoves (owner's choice): **Save premoves** in the box header, only when it can be saved (Lichess game, their turn, from the position now, their move and yours played; `condOk`, `condCan`). It always adds a new set and stays in Analyse; if a saved set already has the line, the header says **Premoves saved** instead (`condHas`). Test: `dev/tests/t327anpre.py <port> phone|pc|land|small [en|es] [shots]`. A move in a daily game waits on the board for **Confirm move** / Cancel (`G.pend`, `pendSend`, `pendUndo`); `applyState` keeps it on top of a resent game, and the clocks treat it as not sent. Lichess games use the same players' bars above and below the board as direct games (name, Elo, taken pieces, small clock). Premoves are kept in **sets**: each Save makes one (`e.s` = its id; old lines without one are set 0). The Premoves screen opens on the list of sets ("Premove 1", main line and "+n" other lines, ✕ deletes; `condSets`, `condTxt`, `condDel`); the list says how many are saved, small in the corner (`.cdC`); moves made from the list start a new set; tapping a row opens that set's tree (`anLoad`, `AN.set`) with a back arrow (`#onCdB`, to the list) and a red **Delete** in the box header, and no Save until it is changed (`anSame`); **Save premoves** saves every branch of the tree, wherever the cursor is, replacing that set or adding a new one (`condSave`; a branch ending on their move loses that move; if two branches answer the same move differently, the first wins), then goes back to the list (`anList`). Back goes set → list → game. The game screen shows no premoves and the Premoves button no count (owner's choice: no wasted space). Daily games have two buttons: **Analyse** (plain) and **Premoves** (their turn; the analysis with **Save premove**, `AN.cond`). **Confirm moves**: in the game settings, `ot.cfmL` (normal games, off by default) and `ot.cfmD` (daily, on by default), `needCf`; the move waits with No / Yes in the middle of the board (`#onCf`), for Lichess and direct games. Test: `dev/tests/t236cfm.js <port> pc|phone rapid|rapid-on|daily|daily-off`. Daily clocks read `2d 5h`, then `h:mm` under a day, then `m:ss` under an hour (`dayFmt`); the Daily games box shows a small board of each position from your side (`mini`), the opponent, whose turn, and your time left (red under 6 h). Test: `dev/tests/t235dclk.js <port> pc|phone`. No Lobby button in daily games (owner's choice): the top Back and the phone Back both go analysis → game → Play screen. **Conditional premoves**: in the analysis, from the game position with the opponent to move, **Premove this line** saves it to `ot.cond` (`condSave`); `condFire` (game stream) and `condSweep` (daily list, every 2 min and 4 s after start, `condSent` stops repeats) send the next move when the opponent plays the expected one, and lines the game leaves are dropped (`condNext`). Lichess keeps no conditional moves for third-party apps (its forecast API needs the `web:mobile` scope of its own app), so the **premove server** (`premove/`) plays them with the app closed: the app sends the token and the lines on every save and Clear (`condSync`, `POST /set`), and a cron every minute checks the player's daily games and plays the answer. While the app is open it also plays them itself (a second send is just refused by Lichess). The analysis box is only its title until a move is made; **Save premove** shows during the analysis whenever it is their turn (dimmed until their move and yours are played from the position now). Test: `dev/tests/t230cond.js <port> pc|phone game|sweep`. Test: `dev/tests/t228daily.js <port> pc|phone daily|rapid`.
  - **Back/forward arrows and scrolling**: `#bBack,#bFwd` keep `touch-action:none` (holding repeats), except when disabled, so a swipe over them scrolls the page (`t262scroll.js`).
  - **Game review screen** (`GRV`, `body.grv`, `grvOn`, `grvOff`, `grvBack`; owner's choice, less clutter): opening a finished game shows a screen of its own on the same board: engine moves, graph, clocks, moves (folded at first, `ot.rvMoves`; one turn a row in a short box that scrolls, with a bar after each move, white or black like its player, as long as the time it took, `mvUsed`, `mvCap`; no numbers) and three buttons, *Game report* (`#grvP`, opens the report; it was called *Accuracy*, which the owner found unclear), *Open on board* and *Review my mistakes*; accuracy is never beside the names; arrows are the engine's unless changed there (`arrRv`, `ot.rvArrMe/Them`), apart from the board's; no tabs, notes, save line, drill, flag or popular moves. *Open on board* leaves only the position with the players' names and pictures and a small *Review ›* button; no graph, clocks or accuracy. Back: errors → review → where it was opened (profile, Play); from the board → review. Anything new about a finished game goes in the review, never on the board. Test: `t316review.js <port> pc|phone|small|land|tall`.
  - **Engine button** (`#bEng`, `#engMenu`, `EP`, `engUI`; approved by the owner): next to *Flip board*, in the board, the review and the errors, and in the puzzle analysis. One switch for everything and, under it, arrows on each turn, evaluation bar, engine lines and, only in the review, evaluation graph and move marks (`ot.mks`). The switch is remembered apart for the board (`ot.eng`, also the puzzles) and the review (`ot.rvEng`); in the errors it starts off and goes off again at the next error, so as not to give the answer away. Off, what was chosen below is kept. Not in games being played nor in the analysis of a daily game: no engine there. The Engine and Drill menus never cover their own button (a second tap closes them; owner's rule) nor go under the tab bar: `popPut` puts them under or over it, on a phone over the bottom of the board. Test: `t336popplace.py <port>`. Test: `t327engbtn.js <port> pc|phone|small|land|tall`.
  - **Going through the errors** (`REP`, `repUI`): no giveaways. Controls (`#repNav`: *Back*, ‹ *Mistake 1 of 3* ›, *Retry* and *Best move*, with words; two rows, one on a phone on its side) take the place of the review's buttons in `#grvB`, under the move arrows (owner's choice: small icons in the title line were not understood); *Back* and the arrow at the top left do the same, back to the review; both stay on purpose (owner's choice: the arrow alone was confusing, and pressing it twice leads out). Each stop is the bad move made on the board, with its mark and an arrow from where the piece was (owner's choice; it was the position before the move, which looked odd). *Retry* takes it back and the player tries any move: `repTry`/`repJudge` mark it once with the same marks as the moves of the game (`JM`). Everything goes by the move on the board (`repM`), however it was reached: with the arrows too, the number, *Retry* and *Best move* are those of the error on the board; *Retry* on any other move takes back your last one (`repBack`); the engine is off at first (see *Engine button*), so no bar, lines or hint arrows, and there is no graph; *Best move* (`repBest`) takes back the last move made, of either side and also in a line of your own, and plays the best one in its place, with a green arrow from where the piece was (owner's choice); *Hide move* goes back to what was there. Test: `t326retry.js <port> pc|phone|small|land` (`LG=es`).
  - **Google session**: left where Firebase puts it (IndexedDB). Never call `setPersistence`: it moved the session on every start and lost it on a quick reload or with localStorage full (`t263session.js`, real library with a fake user).
  - **Settings menu in four tabs** (`#gTabs`, `.gP[data-p]`, `gearMenu.tab('b'|'e'|'l'|'a')`: Board, Analysis, My data, General), chosen by the owner from prototypes (`dev/patch_settings_clear.py`). Rules: nothing is folded, every row says in a small line what it does (`label.chk` = switch, `.sRow` + `.sBtn` = action, `.sF` = choice with its title on top), and words are plain (the owner rejected "Ayudas", "ritmo" and "contar"). It opens on the last tab used. A new setting goes in the tab where it belongs. What the engine shows is not here but in the *Engine* button. Test: `t320settings.py <port> phone|pc|land`.
  - **Popular moves: from which games?** (`ot.popSrc` = `app` | `li`; `liOn()` = Lichess connected and chosen; no value = Lichess if connected). The app's book or only Lichess, switched without disconnecting. *Type of games* and *Elo of the players* (`.lio`) only show with Lichess, because the book has no filters. The book still shows for a moment while Lichess loads, and if Lichess does not answer, with a line that says so (`liBack`).
  - **Settings: engine moves / evaluation bar** (`ot.eln`, `ot.ebar`, on unless `0`): body classes `noEln`, `noEbar`, also in puzzle analysis. With both off and no engine arrows the board's engine does not run (`engUse`). Test: `t261set.js`.
  - **Marks of the moves** (`JM`, `jmGame`, `jmPut`; chosen by the owner from prototypes): in the review and when going through the errors, each move of the game carries on the board its mark, with its squares painted in its colour: only move (violet arrow up), best (green star), good (green tick), ?! (blue), ? (orange), blunder (skull in a red circle, red square). Variations have none. The kinds are in `rep.k`, one letter per move (`repKinds`): "only" = the best move was played and any other loses 10 points of winning chance or more, taking back and forced moves apart; for that the analysis searches once more, without the best move, the positions where it was played (`accOnly`). Reports without `rep.k` are completed (`repOld`) searching only that; their numbers do not change. **`img/blunder.png` is provisional: it looks like Apple's emoji (copyright) and has to be replaced by a free one** (`CREDITS.md`, `TODO.md`). Test: `t321marks.js`.
  - **Report at the end of a game** (owner's choice: it comes by itself, on the board): when the VICTORY / DEFEAT screen (`epic`) closes, by a tap or alone after 6 s, `rpShow` opens the card `#onRp` over the board with the table, *Analyse* (`toAna`, the review) and *Review my mistakes*. Any other ending animation must finish before `epic` or call `rpShow(G)` itself. X, Back, Escape or an arrow close it (`G.rp`, `rpShut`), and then the same table is under the buttons (`#onRep`), never in both places. None for aborted games or under 4 moves. On a phone on its side it is in the middle of the screen. Test: `t324endreport.js <port> pc|phone|land|small [es|en]`.
  - **Game report** (`rec.rep`, `repMake`, `repHTML`): both players side by side: accuracy, how many moves of each kind, with its mark (they add up to all the moves; inaccuracy, mistake, blunder = 5 / 10 / 15 points of winning chance lost, Lichess's limits), and accuracy per part of the game. There is **one analysis per game** (`accTick`, `accWant`, the comment above them): the owner does not want a quick result that changes later, so nothing is shown but a percentage until it is final. Each position gets a fixed number of nodes (100,000; 1,000,000 around a move that seems to change things), so every device gets the same numbers; do not go back to `movetime`. Order: a friend game in progress (nothing shown), the finished game on screen, then saved games without a report, newest first. The one being waited for uses several cores (`accPlan`), the others one core, resting more when their searches take longer than usual, which means that the device is busy or hot (`accRest`); saved games also wait at 20 % of battery or less. Never during a Lichess game. Minimised, it goes on with one core until Android freezes the page; with the app open twice, only the one on screen works (`ot-an` channel). Partial work: `ot.anPart`; opening positions already analysed, reused by other games: `ot.anOp` (neither is synced). Reports from before (`rep.v` not 2) are done again. Test: `t259one.js`. It also keeps the best move of each position (`rep.b`, `repB`, `gmBest`): that arrow is drawn at once and never changes; the other two are the engine's, live (owner's choice: at once is better than exact). Reports without `rep.b` are completed in the background, the open game first. Moves outside the game are searched live as always; finished searches are kept on the device (`ot.engM`, last 1000 positions, not synced nor in the backup; `engKeep`, `engMem`), so any position already searched shows at once. Test: `t318best.js`. Shown under the buttons when a game ends (`#onRep`), and in the review with the button Accuracy (`#repOv`). Errors are dots on the graph. **Repasar mis errores** (`repStart`, `REP`, `#repNav`) goes through them in the graph's place, stopping at the position before each one. Test: `t257rep.js`. In a daily game's analysis the taken pieces follow the analysis (`onCaps`).
  - **Opponent's profile in a game**: tapping the picture or name on their bar (`data-opp`, `oppProf`) opens `#fpOv` over the game; Back returns to it. Direct games use the app's public profile; Lichess ones show ratings and totals from `/api/user/<name>` (`liProf`). Opening an old game from that profile parks the running direct game in `AWAY` (`p2Home()` brings it back; moves keep arriving in `P2.S`).
  - **The Lichess login goes with the Google account** (`liCloud` in index.html, `ACC.liPut`): owner-only document `users/<uid>/apps/<app>/kv/li.tok`, `{tok,scope}` or `{off:token}` after a disconnect or an expired login. Never in the `ot.*` sync, backup or public profile. A login only one device has is checked with Lichess before it is shared, so an expired one never replaces a good one. Disconnect Lichess disconnects all devices; signing out of Google takes a shared login off that device. `ot.liCl` (account it is shared with) and `ot.liOff` are per device. Test: `t312licloud.py <port>` (expect `FAILS 0`).
  - **Lichess login expired** (`LI.dead`, `liDead`, `liGate`): every call in the Play module that uses the login goes through `lf`; a 401 closes a Lichess game on screen, empties its daily games and shows on Play that it expired, with Connect Lichess. Any change of login sends `ot-litok`. Test: `t320lilogin.py <port> phone|pc|land [en|es]`.
  - **A running game always comes back** when the app opens: direct (`ot.p2g`), computer (`ot.botG`, `botKeep`/`botOpen`), Lichess live (`liLive` asks `/api/account/playing`; never daily games). On your **other devices** (Google account) too: the device playing writes one small Firestore document, `users/<uid>/apps/<app>/kv/ot.live` (`ACC.liveSet`, event `ot-livegame`, `LV` in index.html; never in localStorage, never through `pushDirty`, which rewrites every key). The device opened last takes over (`LV.c`), the other lets go (`lvDrop`); one that was already open only shows a bar with a button (`#lvPill`). `P2.hold` stops flagging and rating for a moment after reopening, until the cloud says whether the game ended elsewhere. **An ended game never comes back**: `lvGone(id)` = its id is in `ot.lvEnd` (last 30, device only, sent along as `done` in `ot.live`) or the game is in the history; nothing is written to `ot.live` before the cloud was read; an app that wakes up asks the server first (`lvAsk`, `ACC.liveGet`); and if you already touched the app, a game from another device only shows the button. Tests: `t254live.js`, `t266botgame.js`, `t256liopen.js`, `t320ghost.js`.
  - **Daily games with friends** (owner's choice: through the app, never Lichess; both need Google, and the app says so with the sign-in button, `dlGate`): Play a friend with a time in days. One Firestore document per game, `daily/{id}`, shared by the main and test apps (`dailyNew`/`dailyDo`/`dailySeen`/`dailyWatch` in account.js, `DL`, `dl*` and `FNET` in index.html; `G.fd` marks the game). `firestore.rules` checks turn, time limit and who may end it, with the server's clock; the apps check that moves are legal. Always write with a transaction. Invitations, games and results are in the Daily games box of the Play lobby; a result stays there until it is seen. Notifications `t:'dly'` (push.js, sw.js; `?dly=<id>` opens the game), under the game-invites setting. No Elo, chat, takeback or saved premoves. After changing the rules: `firebase deploy --only firestore:rules --project cheopennigs`.
  - Direct/friend P2P games: PeerJS, own Elo, rematch, end screen. **Friend left** (`p2Gone`, run by the 2 s heartbeat): if the link was alive on this screen and then stays down for 30 s while this phone is online, visible and connected to PeerJS, the game ends: aborted if they had not played a move, else they lose by resignation (status `resign`, so older apps understand it); the message under the buttons counts down. The 30 s are not enough by themselves: the PeerJS server must also say that the friend is not connected (`p2Probe`, `p2Miss`, `P2.no`), else both phones could win when only the link between them breaks; so it can take somewhat longer than 30 s. A phone that was itself closed or offline never counts. `p2Newer` never lets a running copy replace a finished game. Test: `dev/tests/t315left.py <port> abort|resign|back|cut phone|pc` (`window.__P2GONE` shortens the 30 s).
  - **In-game settings** (Lichess and direct games): the main `#gearW` moves into `#onOv .tbar` while `#onOv.inGame` (`gwPlace`, MutationObserver) and back after; class `inGm` hides the study items and shows `.gmOnly`. Order (owner's choice, `gwPlace` moves the rows): coordinates, move dots, sound (it lives in General outside a game), animation, colour, pieces, and last *While playing*: auto-queen (`ot.autoQ`), confirm moves, zen mode (`ot.zen`, `#onOv.zen` hides chat, captured pieces, ratings). Flip board is not in the settings: it is the 5th button of the arrows row (`#onFlip`; `G.flip`, `vo()`, `flipBars()`). Always on, not settings (owner's choice): resign and draw offer need a second tap, and low-time beeps (`sfx('low2')` under 10 s, `sfx('low3')` under 5 s; silent only when Sound is off). Games against the computer use the same ones.
  - **Settings in the puzzles** (all of them): the same `gwPlace` moves the gear into `#pzOv .tbar` while `#pzOv` is open, with class `inRv` on top of `inGm`. Shown: coordinates, legal moves (the puzzle board obeys `ot.legal` too), sound, animation, checkmate animation, colour, pieces; the engine's options are in the *Engine* button (`#pzEngB`), only while analysing. Esc, phone Back and a tap outside close only the settings.
- **Learn.**
  - History (page `hist` of the Learn hub): one row on Learn, with Puzzle history and Drill history inside; Back goes history → History → Learn, also after replaying a puzzle. Puzzle mistake review only shows when there is something to review. Test `t330learnrows.py <port> phone|pc|land [shots]`.
  - Drill history: stats and a cheeky verdict on your drills (`drillHist()`, test `t305drillhist.py <port> phone|pc|land`).
  - Puzzles: rating, "Progress" training runs (adaptive), free practice, mistake review, history, analysis.
  - Puzzles from my games (`MY`, `my*`): your own mistakes and blunders in games with a finished report (`rec.rep`, also chess.com ones), worked out each time from the saved games; nothing is analysed again and only solved ones are stored. The report does not say if other moves were as good, so a move that is not its best is checked by the engine when played and counts if it loses under 5 points of winning chance. Unrated, not in the history. View game sets `GRV.from={pz}`: Back to puzzle (`#grvZ`), the arrow and the phone's Back return to the same puzzle. In every kind of puzzle the button is Skip until it is solved, then Next (Done on the last one); here Skip also sends that game's other mistakes to the end of the queue. Test `t327mypuzzles.js <port> pc|phone|land [es|en]`.
  - Vision training.
- **Profile.** Name, photo with crop, own Elo, games (played and imported; import pasted PGN/moves, e.g. chess.com "Export PGN").
- **Start menu.** Big Board button plus Tree / Play / Learn / Profile.
- **Language.** EN/ES.
  - **Opening names in Spanish** (`OP(name)`, `opInit`): only on screen. Saved lines, groups, merges, exports and every comparison use the English name, so never store or compare what `OP` returns. Names are put together by rules (whole parts, kind of opening, words); the on-screen translator (`tr`) calls it for texts that are exactly a known name, also joined by ` + ` or ` · `; inside a longer text call `OP` yourself. Lists sorted by name sort by the Spanish one. Test: `t265names.js <port> es|en phone|pc|land`.
  - **Dates** are always day/month/year, in English too (owner's choice): `dayTx(t)`. No `toLocaleDateString()` without a locale.
- **Damaged data never stops the app**: `loadCache` mends a line without a name or an id of its own; lists read from storage drop entries that are not objects. Test: `t264broken.js <port> [key|all] [part/parts]` puts broken values in every `ot.*` key (all = 6 parts of about 20 s).
- **PWA.** Installable, works offline after the first load.

## 9. Last state (2026-12-19)

Live on both apps:
- Profile rating cards open Bullet, Blitz, Rapid, and Puzzles history, with Elo charts and win/success rate.
- One Game history list under the rating cards.
- Mode history can be filtered by White, Black, or All.
- Play hub: Play through Lichess, then pick Rapid / Classical / Correspondence / Custom times that Lichess Board API allows. One closed row for each (`.tcRw`, `liOpen`): a tap opens it and closes the others, the chosen time shows on its row, and the custom sliders choose at once (owner's choice: no scrolling to Start game on a computer or an upright phone). Test: `dev/tests/t269litime.js <port> pc|pcS|phone|land`.
- Settings: **Back up everything** and **Restore a backup** have no icons (owner's choice); a small line under each says what it does.
- Import lines takes plain moves, PGN, or a **Lichess study link** (`lichess.org/study/ID` or `/study/ID/CHAPTER`, anywhere in the text): it is fetched from `https://lichess.org/api/study/…pgn` (with `?orientation=true`, else Lichess leaves the side out; private ones are retried with the connected account's token, scope `study:read`; the notice says the real reason, `studyWhy`). **Author turned off downloads**: Lichess answers 403 for the whole study but gives each chapter's PGN, so `studyChapters` gets the list from `study/worker.js` and asks for the chapters one by one, 0.8 s apart, waiting a minute after a 429 (three times at most); chapters that fail are named on a card (`bkCard`) and the rest comes in. (`studyExpand`, `importText`), every chapter with its side lines, side from `[Orientation]`. PGN comments become notes by position and `[%cal]`/`[%csl]` become board marks by moves (`pgnExtras`; nothing already there is replaced: notes are added below, arrows join). The manifest has a `share_target` (`./?imp=1&text=…&url=…`), so sharing a link to the installed app imports it at once (the Android TWA would need its own share intent). Test: `dev/tests/t238study.js <port> pc|phone`.
- No page zoom (owner's choice): the viewport has `maximum-scale=1, user-scalable=no`, `html{touch-action:pan-x pan-y}` stops pinch and double-tap zoom, and iOS gesture events are blocked. The tree's own pinch zoom is unaffected (`#trView` is `touch-action:none` and uses pointer events). Test: `dev/tests/t239zoom.js <port>`.
- Pasted move lists are cleaned first (`movesTidy`): rows of one game are joined (a pair or a single move per row), no dots, evals, piece symbols, 0-0, titles, rows cut anywhere (screen text) and PGN tags without line breaks are fine; a row starting with move 1, or with no number, starts a new line. Test: `dev/tests/t240paste.js <port>`.
- A study chapter with no moves on the board but a PGN inside its comment ("copy the PGN, here it is") is imported from the comment (`pgnLift`). Import always closes the menu first and says what happened: lines added, already had, or without usable moves.
- A position's note shows as text on the board screen (`#posNote`, placed by `notePlace`: phone above the actions row, sized so that the row is still seen above the tab bar; on a short screen, where the tab bar would cover it, over the engine's lines; PC above the move list; tap = edit; hidden while drilling), and moves with a note have a yellow dot in the move list. In the tree a box holds several moves; a tap opens the move that has the note (`trNoteK`). The tree button reads "Tree" / "Árbol" at the start and "On tree" / "Ver en rama" after a move. Test: `dev/tests/t241note.js <port>`.
- Big studies (hundreds of long lines) must not freeze the app. Replay moves with `mkWalk()` (undoes to the shared moves, plays the rest), never a new `Chess()` per line. `VOK` holds move lists known to be legal; `loadCache` checks only the shape of saved lines. `family()` does not replay lines before the opening names have loaded. Test: `dev/tests/t242big.js <port>`.
- **A note at the start position belongs to its line** (owner's choice): key `^w:e4 e5 …` in `ot.notes` (`lnK`, `lnOpen`, `noteKey`, `noteAt`; empty = deleted), shown only with that line open, never on a bare board or in a game. A line with one opens at its start, not its end. Import gives it to every line of that chapter; a chapter with only text gives it to the first line imported. Older notes with the plain position as key (`POS0`) do not say whose they are: they show at the start of any open saved line without its own; importing the study again moves them to their lines. Export writes the lines of each start note as a game apart. Test: `t267startnote.js <port> pc|phone`.
- A long note has a handle (`#posGrip`): drag = any size, tap = whole / closed; kept in `ot.noteH` (this device only). Test: `dev/tests/t244grip.js <port>`.
- Lines can begin at a set-up position (`[FEN]` chapters): `moves[0]` is `'@'` + the FEN with `_` for spaces, and `Chess.move` loads it. `base0(moves)` is 1 for them (ply 1 is their beginning), `mvN(moves,i)` gives the real move number and colour: never use `i%2` on saved lines. They are grouped and named by chapter. Test: `dev/tests/t243pos.js <port> pc|phone`.
- Import leaves out only chapters with an impossible board, and says so; a chapter with only text keeps its text as the note of its position. Chapters of other kinds of chess (`CHESS_VAR`) are left out and moves that cannot be played cut their line, both said.
- **Comments of a PGN are kept as written** (rows, piece symbols, 0-0): `movesTidy` never touches what is inside `{}`; `\u0002` carries the row breaks to `pgnExtras`. A repeated import compares with `flat`, so notes from before, stored on one row, are neither changed nor doubled. Read tags only with `pgnTag` (names can have `\"` and `]`).
- **A Lichess study stays together** (owner's choice: its dozens of openings must not mix with yours). Its lines have `st:{i: study id, n: name}` and `family()` gives that name (`famOwn()` = the opening of the moves), so it is one opening per colour everywhere. In Trees it is one box (`.tpSt`: name, Lichess's mark, a card per colour) with **Start study / Comenzar estudio**, later Continue / Continuar. That opens its chapters on the board in the study's order (`stGo`, `STU`, bar `#stuB`: previous, list of chapters, next), each with its side lines, notes and arrows; any `setLine` ends it. The chapters are in `ot.studies` (synced and in the backup), read each time with `stLoad()`; the text before a chapter's first move is the chapter's own (`#st` in `noteKey`). Lines imported before this join their study when it is imported again (only those saved in a burst; one saved by hand stays yours). Test: `t337studycard.py <port> [phone|pc|land] [es]`.
- Lichess games are `lichess.org/game/ID` now and analysed ones have two comments in a row and side lines: they go to Games (`ccGames`), side lines not kept, and it says so; a file can have many; Profile > Games > Import takes the same files. Tests: `t331import.py <port> [app folder] [phone|pc]`, real studies saved in `dev/tests/studies` and compared with what python-chess reads in them (`.json`). Expect `FAILS 0`.

## Notes' translator (`tr/`)

With the app in Spanish, English notes are shown in Spanish by a translator that runs on the device (engine and model of Firefox). About 28 MB, downloaded once and kept in the cache `ot-tr1` (see `sw.js`); if a file in `tr/` changes, change that cache name. The test app has no copy: it reads `/Chesslopennings/tr/`. Chess words: `TRN_IN` and `TRN_OUT` in `index.html`.

# NBA Hangman

Guess the NBA player. Live at https://nbahangman.netlify.app

`v2.html` is the game. `index.html` is the untouched original, which the 1.0 / 2.0 switch opens.

## Putting it live

Netlify runs `./build-deploy.sh` when `main` changes and publishes the `deploy/` folder it makes. The
live copy of 1.0 gets the crash log's tag there, so the original file stays as it was.

## Crash log

If the page breaks in someone's browser, `signals.js` tells the shared crash log at
[murder-cycle.netlify.app/crashes](https://murder-cycle.netlify.app/crashes). It sends the error,
file, line, browser and a random id made at the first crash. It sends nothing until something
breaks, and nothing at all with Do Not Track on. The original of the file is in the
Murder-Cycle repo: change it there, then copy it here.

## Tests

`tests/` builds `deploy/` and opens it at iPhone size in Safari's engine and in Chromium on every
pull request (`.github/workflows/checks.yml`). It runs on GitHub's machines and reaches no live site.
Visitors only get `deploy/`, so the tests aren't on the site.

## Change log

- **2027-01-02**: Refreshing the page in 2.0 now comes back to the same round: same name, letters, fouls
  and hints. It used to drop the round, so a refresh at five fouls saved a streak that was about to
  end. The refresh itself costs nothing, because phones reload pages by themselves. Leaving that round
  with New Game or a switch of topic at five fouls is still a loss. The round is kept in the browser
  with the stats (`nbaHangman2.round`) and goes when it ends. Two open tabs share one round and one
  set of stats, so a second tab can't be used to learn the name. If the browser blocks storage, a refresh
  still starts over, stats included.
- **2027-01-01**: Fixes to 2.0 only. The original 1.0 files are unchanged.
  - A new game, or a switch of topic, at five fouls now counts as a loss and ends the streak. It used
    to keep it. The name goes in the Game Log. With four fouls or fewer, leaving a round is still free.
  - Keys pressed while 1.0 is showing no longer guess in the 2.0 game behind it.
  - The game now runs when the browser blocks storage. Stats then last until the page closes.
  - Phones: buttons take a tap across at least 44px, letter keys fill the gaps between them, the
    typing box no longer makes an iPhone zoom in, and the page height follows Safari's bars.
  - Long names such as "Gilgeous-Alexander" shrink to fit. They made the page scroll sideways.
  - Devices set to less motion get no bouncing ball, sliding pop-ups or confetti.
  - Blur behind cards now works in older Safari. Added the tests.
- **2026-12-30**: Added the crash log: `signals.js`, its tag in `v2.html`, and a line in
  `build-deploy.sh` for the live copy of 1.0. Netlify now runs that script itself: `deploy/` isn't in
  the repo, so its builds had nothing to publish. Added this README.

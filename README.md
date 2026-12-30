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

## Change log

- **2026-12-30**: Added the crash log: `signals.js`, its tag in `v2.html`, and a line in
  `build-deploy.sh` for the live copy of 1.0. Netlify now runs that script itself: `deploy/` isn't in
  the repo, so its builds had nothing to publish. Added this README.

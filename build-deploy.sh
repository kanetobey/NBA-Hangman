#!/bin/bash
# Builds the Netlify deploy folder.
# Live site structure: Version 2.0 is the homepage (index.html), and the
# untouched original game is served as v1.html for the 1.0 toggle.
# Repo files are never modified — this only assembles copies in deploy/.
set -e
cd "$(dirname "$0")"
rm -rf deploy
mkdir deploy
cp v2.css style.css HangMan.js signals.js deploy/
cp v2.html deploy/index.html
# The original page stays untouched here; its live copy gets the crash log's tag.
sed 's#<meta charset="UTF-8">#&<script src="signals.js" data-project="nba-hangman"></script>#' index.html > deploy/v1.html
sed 's/els.v1Frame.src = "index.html"/els.v1Frame.src = "v1.html"/' v2.js > deploy/v2.js
echo "deploy/ folder ready"

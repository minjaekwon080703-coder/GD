# Where the fire comes from

The flame pieces (`flame-1.webp` to `flame-5.webp`) are cut from one real photo:

- **"A campfire in the mountains.jpg"**, Wikimedia Commons, released **CC0** (public domain dedication):
  https://commons.wikimedia.org/wiki/File:A_campfire_in_the_mountains.jpg

A copy of the photo (1280 px wide) is in `tools/fx/campfire-mountains.jpg`, and `tools/fx/flames.py`
cuts the pieces: it keeps each pixel by how much it is fire, and prints it in the game's greys.
The game uses them when the lighter burns a card (`fire()` in `game/src/ui/app.ts`).

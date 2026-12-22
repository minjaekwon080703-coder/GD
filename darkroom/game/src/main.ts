import './ui/fonts.css';
import './ui/puppets.css';
import './ui/hero-frames.css';
import './ui/rigs.css';
import './ui/boards.gen.css';
import './ui/game.css';
import './ui/looks.css';
import './ui/corner.css';
import './ui/select.css';
import './ui/readable.css';
import './ui/round2.css';
import './ui/pacing.css';
import './ui/cat.css';
import './ui/replay.css';
import './ui/round3.css';
import './ui/paper-kit.css';
import './ui/identity.css';
import './ui/simplify.css';
import './ui/rewind.css';
import './ui/bosses.css';
import './ui/show.css';
import './ui/moves.css';
import './ui/dec18.css';
import './ui/life.css';
import './ui/mirror.css';
import './ui/symbols.css';
import './ui/event.css';
import { startApp } from './ui/app';
startApp();

// the bone light on the flat screens is on by default; ?light=off hides it for comparisons
if (new URLSearchParams(window.location.search).get('light') === 'off') document.documentElement.classList.add('light-off');

import './ui/theme.css';
import './ui/exhibits.css';
import './ui/collection.css';

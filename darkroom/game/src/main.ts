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
import { startApp } from './ui/app';
import { loadLang } from './i18n/lang';

// Korean needs its language file before the first screen (English starts at once)
void loadLang().catch(() => undefined).then(startApp);

// the bone light on the flat screens is on by default; ?light=off hides it for comparisons
if (new URLSearchParams(window.location.search).get('light') === 'off') document.documentElement.classList.add('light-off');

// UI overhaul drafts: ?look=a or ?look=b in the address dresses the screens in that look.
const look = new URLSearchParams(window.location.search).get('look');
if (look === 'a' || look === 'b') document.documentElement.classList.add(`look-${look}`);
// the mix: A's layout on B's desk
if (look === 'c' || look === 'mix') document.documentElement.classList.add('look-b', 'look-c');
// 2.5D: the layers lean and drift a little with the mouse (none when motion is turned down).
if (look === 'a' || look === 'b' || look === 'c' || look === 'mix') {
  const root = document.documentElement;
  window.addEventListener('mousemove', (ev) => {
    if (document.getElementById('stage')?.classList.contains('less-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.style.setProperty('--mx', (ev.clientX / window.innerWidth * 2 - 1).toFixed(3));
    root.style.setProperty('--my', (ev.clientY / window.innerHeight * 2 - 1).toFixed(3));
  });
}

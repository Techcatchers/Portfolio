/**
 * Everything the page does in the browser. The page itself is plain HTML from the build,
 * and each part below finds its elements by their `data-` attributes. No React here: the
 * build bundles this file into the page (src/lib/site-script.ts), so keep it small.
 */
import { addBeacon } from '@/lib/analytics';
import { startDecks } from './decks';
import { startMenu } from './menu';
import { startSeen } from './seen';
import { startVideos } from './videos';
import { fillCareerYears } from './years';

fillCareerYears(new Date());
startMenu();
startDecks();
startSeen();
startVideos();
addBeacon(document, window.location.hostname);

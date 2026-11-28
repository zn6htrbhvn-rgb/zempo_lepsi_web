import { zapniMenu } from './menu.js';
import { zapniHledani } from './hledani-ui.js';
import { obnovOdznak, zapniOvladani } from './kosik.js';
import { zapniLetak } from './letak.js';
import { zapniVypisy } from './vypis.js';

zapniMenu();
zapniHledani();
obnovOdznak();
zapniOvladani();
zapniLetak();
if (document.querySelector('[data-vypis]')) zapniVypisy();
document.addEventListener('kosik:zmena', obnovOdznak);
window.addEventListener('storage', (e) => { if (e.key === 'zp-kosik') obnovOdznak(); });

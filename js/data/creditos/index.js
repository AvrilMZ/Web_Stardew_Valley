import { ICONS } from '../icons.js';
import { section } from '../_helper.js';

import equipo from './equipo.js';

export default section(
        'creditos',
        'Créditos',
        ICONS.star || ICONS.heart || ICONS.clipboard,
        'Quienes desarrollaron este proyecto.',
        [equipo]
);

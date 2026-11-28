import { ICONS } from '../icons.js';
import { section } from '../helpers.js';

import introduccion from './introduccion.js';
import herramientas from './herramientas.js';
import responsabilidades from './responsabilidades.js';
import semana1 from './semana-1.js';
import semana2 from './semana-2.js';
import semana3 from './semana-3.js';
import semana4 from './semana-4.js';
import semana5 from './semana-5.js';
import semana6 from './semana-6.js';
import semana7 from './semana-7.js';

export default section(
        'proyecto',
        'Manual del Proyecto',
        ICONS.clipboard,
        'Herramientas, responsabilidades y avances semana a semana.',
        [
                introduccion,
                herramientas,
                responsabilidades,
                semana1,
                semana2,
                semana3,
                semana4,
                semana5,
                semana6,
                semana7
        ]
);

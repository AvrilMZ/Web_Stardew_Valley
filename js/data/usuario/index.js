import { ICONS } from '../icons.js';
import { section } from '../helpers.js';

import introduccion from './introduccion.js';
import instalacion from './instalacion.js';
import desinstalacion from './desinstalacion.js';
import guiaUso from './guia-uso.js';
import inicioJuego from './inicio-juego.js';
import editorMapas from './editor-mapas.js';

export default section(
        'usuario',
        'Manual del Usuario',
        ICONS.plant,
        'Instalación, configuración y uso del software: servidor, cliente y editor de mapas.',
        [introduccion, instalacion, desinstalacion, guiaUso, inicioJuego, editorMapas]
);

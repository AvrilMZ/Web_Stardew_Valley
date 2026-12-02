import { ICONS } from '../icons.js';
import { section } from '../helpers.js';

import introduccion from './introduccion.js';
import estructura from './estructura.js';
import client from './client.js';
import protocol from './protocol.js';
import concurrency from './concurrency.js';
import persistence from './persistence.js';
import server from './server.js';
import editor from './editor.js';

export default section(
        'tecnica',
        'Documentación Técnica',
        ICONS.gear,
        'Arquitectura, comunicación entre componentes y formatos de datos.',
        [introduccion, estructura, client, protocol, concurrency, persistence, server, editor]
);

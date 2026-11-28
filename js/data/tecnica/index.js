import { ICONS } from '../icons.js';
import { section } from '../helpers.js';

import introduccion from './introduccion.js';
import estructura from './estructura.js';
import client from './client.js';
import protocol from './protocol.js';
import queues from './queues.js';
import server from './server.js';
import editor from './editor.js';

export default section(
        'tecnica',
        'Documentación Técnica',
        ICONS.gear,
        'Arquitectura, comunicación entre componentes y formatos de datos.',
        [introduccion, estructura, client, protocol, queues, server, editor]
);

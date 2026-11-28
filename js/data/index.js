/* index.js — ensambla todas las secciones (orden según el sidebar del wiki) */
import usuario from './usuario/index.js';
import tecnica from './tecnica/index.js';
import proyecto from './proyecto/index.js';
import creditos from './creditos/index.js';

export const DOCS = [usuario, tecnica, proyecto, creditos];

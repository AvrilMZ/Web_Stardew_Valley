/* _helper.js — fábrica de secciones y subsecciones
   El HTML de cada subsección vive en content/<sección>/<id>.html
   y se carga en app.js con fetch(). */
export function subsection(id, label, hint) {
        return { id, label, hint, file: id + '.html' };
}

/* Para secciones enteras */
export function section(id, label, icon, hint, subsections) {
        return { id, label, icon, hint, subsections };
}

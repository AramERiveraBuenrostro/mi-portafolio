// ============================================
// LOCALSTORAGE - Guardar grupos del usuario
// ============================================

const STORAGE_KEY = 'horario_grupos';

// Guardar todos los grupos
function guardarGrupos(grupos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(grupos));
}

// Cargar todos los grupos
function cargarGrupos() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// Agregar un grupo nuevo
function agregarGrupo(grupo) {
    const grupos = cargarGrupos();
    grupos.push(grupo);
    guardarGrupos(grupos);
}

// Eliminar un grupo por índice
function eliminarGrupo(index) {
    const grupos = cargarGrupos();
    grupos.splice(index, 1);
    guardarGrupos(grupos);
}

// Limpiar todos los grupos
function limpiarGrupos() {
    localStorage.removeItem(STORAGE_KEY);
}
// ============================================
// UI - Interfaz de usuario
// ============================================

let gruposActuales = [];
let horariosTemp = [];

// Inicializar al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    cargarGruposGuardados();
    configurarEventos();
});

// Cargar grupos desde LocalStorage
function cargarGruposGuardados() {
    gruposActuales = cargarGrupos();
    actualizarListaGrupos();
    actualizarCheckboxPrioritarias();
    mostrarRecomendacionesIA(gruposActuales);
}

// Actualizar la lista visual de grupos
function actualizarListaGrupos() {
    const contenedor = document.getElementById('lista-grupos');
    
    if (!contenedor) return;
    
    if (gruposActuales.length === 0) {
        contenedor.innerHTML = '<p class="texto-muted">📋 No hay grupos. Agrega uno arriba.</p>';
        return;
    }
    
    let html = '';
    gruposActuales.forEach((grupo, index) => {
        const horariosStr = grupo.horarios.map(h => `${h.dia} ${h.inicio}-${h.fin}`).join(', ');
        html += `
            <div class="item-grupo">
                <div class="item-grupo-info">
                    <strong>${grupo.grupo}</strong> - ${grupo.asignatura}<br>
                    <small>👨‍🏫 ${grupo.profesor}</small><br>
                    <small>📅 ${horariosStr}</small>
                </div>
                <button class="btn-eliminar" data-index="${index}">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </div>
        `;
    });
    
    contenedor.innerHTML = html;
    
    // Agregar eventos a los botones eliminar
    document.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(btn.dataset.index);
            eliminarGrupo(index);
            gruposActuales = cargarGrupos();
            actualizarListaGrupos();
            actualizarCheckboxPrioritarias();
            mostrarRecomendacionesIA(gruposActuales);
        });
    });
}

// Actualizar checkboxes de materias prioritarias
function actualizarCheckboxPrioritarias() {
    const contenedor = document.getElementById('prioritarias-lista');
    if (!contenedor) return;
    
    // Obtener asignaturas únicas
    const asignaturas = [...new Set(gruposActuales.map(g => g.asignatura))];
    
    if (asignaturas.length === 0) {
        contenedor.innerHTML = '<p class="texto-muted">Agrega grupos para ver materias</p>';
        return;
    }
    
    let html = '';
    asignaturas.forEach(asignatura => {
        html += `
            <label>
                <input type="checkbox" class="prioritaria-check" value="${asignatura}">
                ${asignatura}
            </label>
        `;
    });
    
    contenedor.innerHTML = html;
}

// Configurar todos los eventos de la interfaz
function configurarEventos() {
    // Agregar horario
    const btnAgregarHorario = document.getElementById('agregarHorario');
    if (btnAgregarHorario) {
        btnAgregarHorario.addEventListener('click', agregarFilaHorario);
    }
    
    // Guardar grupo
    const btnGuardarGrupo = document.getElementById('guardarGrupo');
    if (btnGuardarGrupo) {
        btnGuardarGrupo.addEventListener('click', guardarGrupoDesdeFormulario);
    }
    
    // Generar horario
    const btnGenerar = document.getElementById('generarHorario');
    if (btnGenerar) {
        btnGenerar.addEventListener('click', generarHorarioClick);
    }
    
    // Descargar imagen
    const btnImagen = document.getElementById('descargarImagen');
    if (btnImagen) {
        btnImagen.addEventListener('click', descargarTablaComoImagen);
    }
}

// Agregar una nueva fila de horario
function agregarFilaHorario() {
    const contenedor = document.getElementById('horarios-lista');
    const nuevaFila = document.createElement('div');
    nuevaFila.className = 'horario-fila';
    nuevaFila.innerHTML = `
        <select class="select-dia">
            <option>Lunes</option><option>Martes</option><option>Miércoles</option>
            <option>Jueves</option><option>Viernes</option>
        </select>
        <input type="time" class="hora-inicio" value="08:00">
        <input type="time" class="hora-fin" value="10:00">
        <button type="button" class="btn-eliminar-horario">🗑</button>
    `;
    
    const btnEliminar = nuevaFila.querySelector('.btn-eliminar-horario');
    btnEliminar.addEventListener('click', () => {
        nuevaFila.remove();
    });
    
    contenedor.appendChild(nuevaFila);
}

// Guardar grupo desde el formulario
function guardarGrupoDesdeFormulario() {
    const grupo = document.getElementById('grupo').value.trim();
    const asignatura = document.getElementById('asignatura').value.trim().toUpperCase();
    const profesor = document.getElementById('profesor').value.trim().toUpperCase();
    
    if (!grupo || !asignatura || !profesor) {
        alert('⚠️ Completa: Grupo, Asignatura y Profesor');
        return;
    }
    
    // Recoger horarios
    const filas = document.querySelectorAll('#horarios-lista .horario-fila');
    const horarios = [];
    
    for (const fila of filas) {
        const dia = fila.querySelector('.select-dia').value;
        const inicio = fila.querySelector('.hora-inicio').value;
        const fin = fila.querySelector('.hora-fin').value;
        
        if (inicio && fin) {
            horarios.push({ dia, inicio, fin });
        }
    }
    
    if (horarios.length === 0) {
        alert('⚠️ Agrega al menos un horario');
        return;
    }
    
    const nuevoGrupo = {
        grupo: grupo,
        asignatura: asignatura,
        profesor: profesor,
        horarios: horarios
    };
    
    agregarGrupo(nuevoGrupo);
    gruposActuales = cargarGrupos();
    
    // Limpiar formulario
    document.getElementById('grupo').value = '';
    document.getElementById('asignatura').value = '';
    document.getElementById('profesor').value = '';
    
    // Limpiar horarios (dejar solo uno por defecto)
    const contenedorHorarios = document.getElementById('horarios-lista');
    contenedorHorarios.innerHTML = `
        <div class="horario-fila">
            <select class="select-dia">
                <option>Lunes</option><option>Martes</option><option>Miércoles</option>
                <option>Jueves</option><option>Viernes</option>
            </select>
            <input type="time" class="hora-inicio" value="08:00">
            <input type="time" class="hora-fin" value="10:00">
            <button type="button" class="btn-eliminar-horario" disabled>🗑</button>
        </div>
    `;
    
    actualizarListaGrupos();
    actualizarCheckboxPrioritarias();
    mostrarRecomendacionesIA(gruposActuales);
    
    alert('✅ Grupo guardado correctamente');
}

// Generar horario al hacer clic
async function generarHorarioClick() {
    if (gruposActuales.length === 0) {
        alert('⚠️ Agrega al menos un grupo primero');
        return;
    }
    
    // Obtener materias prioritarias
    const prioritariaChecks = document.querySelectorAll('.prioritaria-check:checked');
    const materiasPrioritarias = Array.from(prioritariaChecks).map(cb => cb.value);
    
    // Obtener profesores favoritos
    const profesoresFavoritosInput = document.getElementById('profesoresFavoritos').value;
    const profesoresFavoritos = profesoresFavoritosInput ? 
        profesoresFavoritosInput.toUpperCase().split(',').map(p => p.trim()) : [];
    
    // Obtener profesores que no gustan
    const profesoresNoGustanInput = document.getElementById('profesoresNoGustan').value;
    const profesoresNoGustan = profesoresNoGustanInput ? 
        profesoresNoGustanInput.toUpperCase().split(',').map(p => p.trim()) : [];
    
    // Obtener turno
    const turno = document.getElementById('turno').value;
    
    // Obtener prioridades
    const prioridadChecks = document.querySelectorAll('.prioridad:checked');
    const prioridades = {
        materias: false,
        compacto: false,
        diasLibres: false
    };
    prioridadChecks.forEach(cb => {
        const valor = cb.value;
        if (valor === 'materias') prioridades.materias = true;
        if (valor === 'compacto') prioridades.compacto = true;
        if (valor === 'diasLibres') prioridades.diasLibres = true;
    });
    
    // Mostrar mensaje de carga
    const btnGenerar = document.getElementById('generarHorario');
    const textoOriginal = btnGenerar.innerHTML;
    btnGenerar.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Analizando con IA...';
    btnGenerar.disabled = true;
    
    // Simular pequeño delay para mostrar el mensaje
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Generar horario (por ahora versión simplificada)
    const resultado = generarHorarioSimple(
        gruposActuales, 
        materiasPrioritarias, 
        profesoresFavoritos, 
        profesoresNoGustan, 
        turno, 
        prioridades
    );
    
    // Restaurar botón
    btnGenerar.innerHTML = textoOriginal;
    btnGenerar.disabled = false;
    
    // Mostrar resultado
    if (resultado.exito) {
        mostrarResultado(resultado);
    } else {
        alert(resultado.mensaje);
    }
}

// Versión simplificada de generación de horario
function generarHorarioSimple(grupos, materiasPrioritarias, profesoresFavoritos, profesoresNoGustan, turno, prioridades) {
    // Filtrar por turno
    let gruposFiltrados = filtrarPorTurno(grupos, turno);
    
    if (gruposFiltrados.length === 0) {
        return { exito: false, mensaje: 'No hay grupos disponibles con el turno seleccionado.' };
    }
    
    // Agrupar por asignatura
    const gruposPorAsignatura = {};
    for (const grupo of gruposFiltrados) {
        if (!gruposPorAsignatura[grupo.asignatura]) {
            gruposPorAsignatura[grupo.asignatura] = [];
        }
        gruposPorAsignatura[grupo.asignatura].push(grupo);
    }
    
    const asignaturas = Object.keys(gruposPorAsignatura);
    
    // Elegir un grupo por asignatura (simplificado: el primero que no choque)
    const seleccionados = [];
    for (const asignatura of asignaturas) {
        const opciones = gruposPorAsignatura[asignatura];
        let elegido = null;
        
        for (const opcion of opciones) {
            if (!grupoChoqueConGrupos(opcion, seleccionados)) {
                elegido = opcion;
                break;
            }
        }
        
        if (elegido) {
            seleccionados.push(elegido);
        }
    }
    
    if (seleccionados.length === 0) {
        return { exito: false, mensaje: 'No se pudo generar un horario sin choques.' };
    }
    
    return {
        exito: true,
        combinacion: seleccionados,
        materiasLogradas: seleccionados.length,
        totalMaterias: asignaturas.length
    };
}

// Mostrar resultado en la interfaz
function mostrarResultado(resultado) {
    const resultadoCard = document.getElementById('resultado-card');
    const tablaContainer = document.getElementById('tabla-horario');
    
    if (!resultadoCard || !tablaContainer) return;
    
    const html = generarTablaHTML(resultado.combinacion);
    tablaContainer.innerHTML = html;
    resultadoCard.style.display = 'block';
    
    // Scroll al resultado
    resultadoCard.scrollIntoView({ behavior: 'smooth' });
}

// Generar tabla HTML del horario
function generarTablaHTML(combinacion) {
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    const horas = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
    
    let tabla = '<table class="tabla-horario"><thead><tr><th>Hora</th>';
    for (const dia of dias) {
        tabla += `<th>${dia}</th>`;
    }
    tabla += '</tr></thead><tbody>';
    
    for (const hora of horas) {
        const horaStr = `${hora}:00`;
        const horaSig = `${hora+1}:00`;
        tabla += `<tr><td>${horaStr}-${horaSig}</td>`;
        
        for (const dia of dias) {
            let materiaEnHorario = '';
            for (const grupo of combinacion) {
                for (const horario of grupo.horarios) {
                    if (horario.dia === dia) {
                        const inicio = convertirHoraNumero(horario.inicio);
                        const fin = convertirHoraNumero(horario.fin);
                        if (inicio <= hora && fin > hora) {
                            materiaEnHorario = grupo.asignatura.substring(0, 15);
                            break;
                        }
                    }
                }
                if (materiaEnHorario) break;
            }
            tabla += `<td>${materiaEnHorario}</td>`;
        }
        tabla += '</tr>';
    }
    
    tabla += '</tbody></table>';
    return tabla;
}
// ============================================
// IA PROFESORES - Análisis de profesores
// ============================================

// Convertir hora a número
function convertirHoraNumeroIA(horaStr) {
    if (!horaStr) return 0;
    const [h, m] = horaStr.split(':');
    return parseInt(h) + parseInt(m) / 60;
}

// Calcular puntuación de compacidad para un profesor
function calcularPuntuacionProfesor(horarios) {
    if (!horarios || horarios.length === 0) return 0;
    
    // Ordenar horarios
    const ordenados = [...horarios].sort((a,b) => {
        if (a.dia !== b.dia) {
            const dias = ['Lunes','Martes','Miércoles','Jueves','Viernes'];
            return dias.indexOf(a.dia) - dias.indexOf(b.dia);
        }
        return convertirHoraNumeroIA(a.inicio) - convertirHoraNumeroIA(b.inicio);
    });
    
    // Calcular gaps entre clases
    let gaps = [];
    for (let i = 0; i < ordenados.length - 1; i++) {
        const actual = ordenados[i];
        const siguiente = ordenados[i+1];
        
        const finActual = convertirHoraNumeroIA(actual.fin);
        const inicioSig = convertirHoraNumeroIA(siguiente.inicio);
        
        let gap = inicioSig - finActual;
        if (actual.dia !== siguiente.dia) {
            gap = (24 - finActual) + inicioSig;
        }
        if (gap > 0) gaps.push(gap);
    }
    
    // Calcular varianza de horarios (dispersión)
    const horasInicio = ordenados.map(h => convertirHoraNumeroIA(h.inicio));
    const media = horasInicio.reduce((a,b) => a+b, 0) / horasInicio.length;
    const varianza = horasInicio.reduce((sum, h) => sum + Math.pow(h - media, 2), 0) / horasInicio.length;
    
    // Puntuación: menor varianza y menores gaps = más compacto
    let puntuacion = 100 - (varianza * 5) - (gaps.reduce((a,b) => a+b, 0) / 2);
    puntuacion = Math.max(0, Math.min(100, puntuacion));
    
    return Math.round(puntuacion);
}

// Analizar todos los profesores
function analizarProfesores(grupos) {
    if (!grupos || grupos.length === 0) return [];
    
    // Agrupar horarios por profesor
    const profesorHorarios = {};
    
    for (const grupo of grupos) {
        if (!profesorHorarios[grupo.profesor]) {
            profesorHorarios[grupo.profesor] = [];
        }
        for (const horario of grupo.horarios) {
            profesorHorarios[grupo.profesor].push({
                dia: horario.dia,
                inicio: horario.inicio,
                fin: horario.fin
            });
        }
    }
    
    // Calcular puntuación para cada profesor
    const resultados = [];
    for (const [nombre, horarios] of Object.entries(profesorHorarios)) {
        const puntuacion = calcularPuntuacionProfesor(horarios);
        resultados.push({
            nombre: nombre,
            puntuacion: puntuacion,
            numClases: horarios.length
        });
    }
    
    // Ordenar por puntuación (mejores primero)
    resultados.sort((a,b) => b.puntuacion - a.puntuacion);
    
    return resultados;
}

// Mostrar recomendaciones IA en la interfaz
function mostrarRecomendacionesIA(grupos) {
    const contenedor = document.getElementById('ia-recomendaciones');
    
    if (!contenedor) return;
    
    if (!grupos || grupos.length === 0) {
        contenedor.innerHTML = '<p class="texto-muted">📋 Agrega grupos para ver recomendaciones IA.</p>';
        return;
    }
    
    const resultados = analizarProfesores(grupos);
    
    if (resultados.length === 0) {
        contenedor.innerHTML = '<p class="texto-muted">⚠️ No se encontraron profesores para analizar.</p>';
        return;
    }
    
    const mejor = resultados[0];
    const peor = resultados[resultados.length - 1];
    const segundoMejor = resultados[1];
    
    let html = '';
    
    // Mejor profesor
    html += `<div class="recomendacion-buena">
        <i class="fas fa-star"></i> <strong>⭐ MÁS RECOMENDADO para horario COMPACTO:</strong><br>
        ${mejor.nombre} (puntuación IA: ${mejor.puntuacion}/100)
    </div>`;
    
    // Segundo mejor (si existe)
    if (segundoMejor && segundoMejor.puntuacion >= 60) {
        html += `<div class="recomendacion-neutral">
            <i class="fas fa-check-circle"></i> <strong>✅ TAMBIÉN RECOMENDADO:</strong><br>
            ${segundoMejor.nombre} (${segundoMejor.puntuacion}/100)
        </div>`;
    }
    
    // Peor profesor (si tiene mala puntuación)
    if (peor && peor.puntuacion < 50 && peor.nombre !== mejor.nombre) {
        html += `<div class="recomendacion-mala">
            <i class="fas fa-exclamation-triangle"></i> <strong>⚠️ MENOS RECOMENDADO (horarios dispersos):</strong><br>
            ${peor.nombre} (puntuación IA: ${peor.puntuacion}/100)
        </div>`;
    }
    
    // Sugerencia final
    html += `<div class="recomendacion-neutral" style="margin-top:15px;">
        <i class="fas fa-lightbulb"></i> <strong>💡 Sugerencia IA:</strong><br>
        Para un horario más compacto, prioriza a <strong>${mejor.nombre}</strong> en tus materias prioritarias.
    </div>`;
    
    contenedor.innerHTML = html;
}
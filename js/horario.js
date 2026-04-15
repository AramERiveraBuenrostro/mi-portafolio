// ============================================
// HORARIO - Funciones base y utilidades
// ============================================

// Convertir hora "14:30" a número (14.5)
function convertirHoraNumero(horaStr) {
    if (!horaStr) return 0;
    const [h, m] = horaStr.split(':');
    return parseInt(h) + parseInt(m) / 60;
}

// Verificar si dos horarios chocan
function hayChoque(horario1, horario2) {
    if (horario1.dia !== horario2.dia) return false;
    
    const inicio1 = convertirHoraNumero(horario1.inicio);
    const fin1 = convertirHoraNumero(horario1.fin);
    const inicio2 = convertirHoraNumero(horario2.inicio);
    const fin2 = convertirHoraNumero(horario2.fin);
    
    return !(fin1 <= inicio2 || fin2 <= inicio1);
}

// Verificar si un grupo choca con otros grupos
function grupoChoqueConGrupos(grupo, otrosGrupos) {
    for (const otro of otrosGrupos) {
        for (const h1 of grupo.horarios) {
            for (const h2 of otro.horarios) {
                if (hayChoque(h1, h2)) return true;
            }
        }
    }
    return false;
}

// Filtrar grupos por turno (matutino, vespertino, mixto)
function filtrarPorTurno(grupos, turno) {
    if (turno === 'mixto') return grupos;
    
    return grupos.filter(grupo => {
        for (const horario of grupo.horarios) {
            const horaInicio = convertirHoraNumero(horario.inicio);
            if (turno === 'matutino' && horaInicio >= 14) return false;
            if (turno === 'vespertino' && horaInicio < 14) return false;
        }
        return true;
    });
}

// Calcular huecos totales entre horarios (para medir compacidad)
function calcularHuecos(horarios) {
    if (!horarios || horarios.length <= 1) return 0;
    
    const ordenados = [...horarios].sort((a,b) => {
        if (a.dia !== b.dia) {
            const dias = ['Lunes','Martes','Miércoles','Jueves','Viernes'];
            return dias.indexOf(a.dia) - dias.indexOf(b.dia);
        }
        return convertirHoraNumero(a.inicio) - convertirHoraNumero(b.inicio);
    });
    
    let huecoTotal = 0;
    for (let i = 0; i < ordenados.length - 1; i++) {
        const actual = ordenados[i];
        const siguiente = ordenados[i+1];
        
        const finActual = convertirHoraNumero(actual.fin);
        const inicioSig = convertirHoraNumero(siguiente.inicio);
        
        let hueco = inicioSig - finActual;
        if (actual.dia !== siguiente.dia) {
            hueco = (24 - finActual) + inicioSig;
        }
        
        if (hueco > 0) huecoTotal += hueco;
    }
    
    return Math.round(huecoTotal * 10) / 10;
}
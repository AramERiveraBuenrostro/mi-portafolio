// ============================================
// IMAGEN - Capturar tabla como imagen
// ============================================

async function descargarTablaComoImagen() {
    const tabla = document.querySelector('.tabla-horario');
    
    if (!tabla) {
        alert('⚠️ No hay horario generado para descargar.');
        return;
    }
    
    try {
        // Mostrar mensaje de espera
        const btn = document.getElementById('descargarImagen');
        const textoOriginal = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Generando imagen...';
        btn.disabled = true;
        
        // Capturar la tabla como imagen
        const canvas = await html2canvas(tabla, {
            scale: 2,
            backgroundColor: '#ffffff',
            logging: false
        });
        
        // Crear enlace de descarga
        const enlace = document.createElement('a');
        enlace.download = 'mi-horario.png';
        enlace.href = canvas.toDataURL('image/png');
        enlace.click();
        
        // Restaurar botón
        btn.innerHTML = textoOriginal;
        btn.disabled = false;
        
    } catch (error) {
        console.error('Error al generar imagen:', error);
        alert('❌ Error al generar la imagen. Intenta de nuevo.');
        
        // Restaurar botón
        const btn = document.getElementById('descargarImagen');
        if (btn) {
            btn.innerHTML = '<i class="fas fa-camera"></i> Descargar como Imagen';
            btn.disabled = false;
        }
    }
}
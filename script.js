// URL de la API
const API_URL = 'http://localhost:3000/api';

// ========== FUNCIONES DE LOGIN ==========

async function registrarUsuario() {
    const user = document.getElementById('nuevoUsuario').value;
    const pass = document.getElementById('nuevaPassword').value;
    const confirmar = document.getElementById('confirmarPassword').value;
    
    if (!user || !pass || !confirmar) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    if (pass !== confirmar) {
        alert('Las contraseñas no coinciden');
        return;
    }
    
    if (pass.length < 3) {
        alert('La contraseña debe tener al menos 3 caracteres');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/registro`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ user, pass })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            window.location.href = 'login.html';
        } else {
            alert(data.error || 'Error al registrar usuario');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión con el servidor.');
    }
}

async function iniciarSesion() {
    const user = document.getElementById('email').value;
    const pass = document.getElementById('password').value;
    
    if (!user || !pass) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ user, pass })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('sesionActiva', JSON.stringify({ usuario: data.usuario }));
            window.location.href = 'inicio.html';
        } else {
            alert(data.error || 'Error al iniciar sesión');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión con el servidor. Asegúrate de que el servidor Node.js esté corriendo.');
    }
}

function cerrarSesion() {
    localStorage.removeItem('sesionActiva');
    window.location.href = 'login.html';
}

// ========== FUNCIONES DE LUGARES ==========

const coloresCards = [
    '#e1f5f1', '#f1f8e9', '#fce4ec', '#ede7f6', '#e8f5e9',
    '#fff3e0', '#f3e5f5', '#e0f2f1', '#f9fbe7', '#ede7e8',
    '#d0f4de', '#ffe0b2', '#f8bbd0', '#c5cae9', '#d1c4e9',
    '#b2dfdb', '#ffccbc', '#c8e6c9', '#f0f4c3', '#fce4ec'
];

async function cargarLugares() {
    const container = document.getElementById('lugaresContainer');
    
    if (!container) return;
    
    try {
        const response = await fetch(`${API_URL}/lugares`);
        const lugares = await response.json();
        
        if (lugares.length === 0) {
            container.innerHTML = '<p class="text-center">No hay lugares registrados</p>';
            return;
        }
        
        container.innerHTML = '';
        
        lugares.forEach((lugar, index) => {
            const colorIndex = index % coloresCards.length;
            const card = document.createElement('div');
            card.className = 'col-md-4 mb-4 d-flex';
            
            const estrellas = '⭐⭐⭐⭐⭐';
            
            // Truncar descripción
            const descripcionCorta = lugar.descripcion.length > 100 
                ? lugar.descripcion.substring(0, 100) + '...' 
                : lugar.descripcion;
            
            card.innerHTML = `
                <div class="card flex-fill" style="background-color: ${coloresCards[colorIndex]}">
                    <img src="${lugar.imagen}" class="card-img-top" alt="${lugar.nombre_lugar}" onerror="this.src='https://via.placeholder.com/400x180?text=Sin+Imagen'">
                    <div class="card-body">
                        <h5 class="card-title">${lugar.nombre_lugar}</h5>
                        <p class="card-text">${descripcionCorta}</p>
                        <p>${estrellas}</p>
                        <a href="lugar.html?nombre=${encodeURIComponent(lugar.nombre_lugar)}" class="btn btn-sm btn-primary">Ver más</a>
                    </div>
                </div>
            `;
            
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = '<p class="text-center text-danger">Error al cargar lugares. Verifica que el servidor esté corriendo.</p>';
    }
}

// ========== FUNCIONES DE LUGAR INDIVIDUAL ==========

async function cargarLugar() {
    const urlParams = new URLSearchParams(window.location.search);
    const nombre = urlParams.get('nombre');
    
    const contenidoLugar = document.getElementById('contenidoLugar');
    
    if (!nombre) {
        contenidoLugar.innerHTML = '<p>Nombre de lugar no válido</p>';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/lugares/${encodeURIComponent(nombre)}`);
        const lugar = await response.json();
        
        if (!response.ok) {
            contenidoLugar.innerHTML = '<p>Lugar no encontrado</p>';
            return;
        }
        
        mostrarLugar(lugar);
    } catch (error) {
        console.error('Error:', error);
        contenidoLugar.innerHTML = '<p style="color: red;">Error al cargar el lugar</p>';
    }
}

function mostrarLugar(data) {
    const sesion = localStorage.getItem('sesionActiva');
    const usuarioActual = sesion ? JSON.parse(sesion).usuario : 'Anónimo';
    
    let html = `
        <div class="parallax" style="background-image: url('${data.imagen}')">
            <h1>${data.nombre_lugar}</h1>
        </div>

        <div class="contenido">
            <h2>Descripción</h2>
            <p>${data.descripcion}</p>
            
            <h4>Importancia</h4>
            <p>${data.importancia}</p>

            <div class="formulario-resena mt-5 mb-5">
                <h4>Deja tu reseña</h4>
                <div class="card p-4" style="background-color: #f0f8ff;">
                    <input type="hidden" id="lugarActual" value="${data.nombre_lugar}">
                    <div class="mb-3">
                        <label class="form-label">Usuario</label>
                        <input type="text" id="usuarioResena" class="form-control" value="${usuarioActual}" placeholder="Tu nombre">
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Calificación</label>
                        <select id="estrellasResena" class="form-control">
                            <option value="5">⭐⭐⭐⭐⭐ (5 estrellas)</option>
                            <option value="4">⭐⭐⭐⭐ (4 estrellas)</option>
                            <option value="3">⭐⭐⭐ (3 estrellas)</option>
                            <option value="2">⭐⭐ (2 estrellas)</option>
                            <option value="1">⭐ (1 estrella)</option>
                        </select>
                    </div>
                    <div class="mb-3">
                        <label class="form-label">Tu opinión</label>
                        <textarea id="opinionResena" class="form-control" rows="3" placeholder="Escribe tu experiencia..."></textarea>
                    </div>
                    <button class="btn btn-primary" onclick="crearResena()">Publicar Reseña</button>
                </div>
            </div>

            <div class="reseñas">
                <h4>Reseñas de visitantes</h4>
    `;

    if (data.resenas && data.resenas.length > 0) {
        data.resenas.forEach(r => {
            const estrellasLlenas = "★".repeat(r.estrellas);
            const estrellasVacias = "☆".repeat(5 - r.estrellas);
            
            html += `
                <div class="reseña">
                    <div class="usuario">${r.usuario}</div>
                    <div class="estrella">${estrellasLlenas}${estrellasVacias}</div>
                    <p>${r.desc_resena}</p>
                </div>
            `;
        });
    } else {
        html += '<p>Aún no hay reseñas. ¡Sé el primero en dejar una!</p>';
    }

    html += `</div></div>`;
    document.getElementById("contenidoLugar").innerHTML = html;
}

// ========== FUNCIÓN PARA CREAR RESEÑA ==========

async function crearResena() {
    const usuario = document.getElementById('usuarioResena').value;
    const estrellas = parseInt(document.getElementById('estrellasResena').value);
    const desc_resena = document.getElementById('opinionResena').value;
    const lugar_resena = document.getElementById('lugarActual').value;
    
    if (!usuario || !desc_resena) {
        alert('Por favor completa todos los campos');
        return;
    }
    
    if (desc_resena.length < 10) {
        alert('La reseña debe tener al menos 10 caracteres');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/resenas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                estrellas,
                desc_resena,
                usuario,
                lugar_resena
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('¡Reseña publicada exitosamente!');
            window.location.reload();
        } else {
            alert(data.error || 'Error al crear reseña');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error de conexión con el servidor');
    }
}
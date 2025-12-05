const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('../frontend'));

// ========== RUTAS DE LOGIN ==========
// Tabla: login (user, pass)

// Registrar nuevo usuario
app.post('/api/registro', (req, res) => {
    const { user, pass } = req.body;
    
    if (!user || !pass) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    
    // Verificar si el usuario ya existe
    db.query('SELECT * FROM login WHERE user = ?', [user], (err, results) => {
        if (err) {
            console.error('Error al buscar usuario:', err);
            return res.status(500).json({ error: 'Error en el servidor' });
        }
        
        if (results.length > 0) {
            return res.status(400).json({ error: 'El usuario ya existe' });
        }
        
        // Insertar nuevo usuario
        db.query('INSERT INTO login (user, pass) VALUES (?, ?)', 
            [user, pass], 
            (err, result) => {
                if (err) {
                    console.error('Error al registrar usuario:', err);
                    return res.status(500).json({ error: 'Error al registrar usuario' });
                }
                console.log('✅ Usuario registrado:', user);
                res.json({ 
                    success: true, 
                    message: 'Usuario registrado exitosamente'
                });
            }
        );
    });
});

app.post('/api/login', (req, res) => {
    const { user, pass } = req.body;
    
    if (!user || !pass) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    
    db.query('SELECT * FROM login WHERE user = ? AND pass = ?', 
        [user, pass], 
        (err, results) => {
            if (err) {
                console.error('Error al hacer login:', err);
                return res.status(500).json({ error: 'Error en el servidor' });
            }
            
            if (results.length === 0) {
                return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
            }
            
            console.log('✅ Login exitoso:', user);
            res.json({ 
                success: true, 
                message: 'Login exitoso',
                usuario: results[0].user 
            });
        }
    );
});

// ========== RUTAS DE LUGARES ==========
// Tabla: lugar (descripcion, importancia, imagen, nombre_lugar)

// Obtener todos los lugares
app.get('/api/lugares', (req, res) => {
    db.query('SELECT * FROM lugar ORDER BY nombre_lugar ASC', 
        (err, results) => {
            if (err) {
                console.error('Error al obtener lugares:', err);
                return res.status(500).json({ error: 'Error al obtener lugares' });
            }
            console.log(`📋 Lugares obtenidos: ${results.length}`);
            res.json(results);
        }
    );
});

// Obtener un lugar específico por nombre
app.get('/api/lugares/:nombre', (req, res) => {
    const nombre = decodeURIComponent(req.params.nombre);
    
    // Obtener información del lugar
    db.query('SELECT * FROM lugar WHERE nombre_lugar = ?', [nombre], (err, lugarResults) => {
        if (err) {
            console.error('Error al obtener lugar:', err);
            return res.status(500).json({ error: 'Error al obtener lugar' });
        }
        
        if (lugarResults.length === 0) {
            return res.status(404).json({ error: 'Lugar no encontrado' });
        }
        
        const lugar = lugarResults[0];
        
        // Obtener reseñas del lugar usando lugar_resena
        db.query('SELECT * FROM resena WHERE lugar_resena = ? ORDER BY estrellas DESC', 
            [lugar.nombre_lugar],
            (err, resenaResults) => {
                if (err) {
                    console.error('Error al obtener reseñas:', err);
                    lugar.resenas = [];
                } else {
                    lugar.resenas = resenaResults;
                }
                
                res.json(lugar);
            }
        );
    });
});

// Registrar nuevo lugar
app.post('/api/lugares', (req, res) => {
    const { nombre_lugar, descripcion, importancia, imagen } = req.body;
    
    if (!nombre_lugar || !descripcion || !importancia) {
        return res.status(400).json({ error: 'Los campos nombre, descripción e importancia son requeridos' });
    }
    
    const query = `INSERT INTO lugar (nombre_lugar, descripcion, importancia, imagen) 
                   VALUES (?, ?, ?, ?)`;
    
    db.query(query, 
        [nombre_lugar, descripcion, importancia, imagen || null], 
        (err, result) => {
            if (err) {
                console.error('Error al registrar lugar:', err);
                return res.status(500).json({ error: 'Error al registrar lugar' });
            }
            console.log('✅ Lugar registrado:', nombre_lugar);
            res.json({ 
                success: true, 
                message: 'Lugar registrado exitosamente'
            });
        }
    );
});

// ========== RUTAS DE RESEÑAS ==========
// Tabla: resena (estrellas, desc_resena, usuario)

// Crear nueva reseña
app.post('/api/resenas', (req, res) => {
    const { estrellas, desc_resena, usuario, lugar_resena } = req.body;
    
    if (!estrellas || !desc_resena || !usuario || !lugar_resena) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }
    
    if (estrellas < 1 || estrellas > 5) {
        return res.status(400).json({ error: 'Las estrellas deben estar entre 1 y 5' });
    }
    
    const query = `INSERT INTO resena (estrellas, desc_resena, usuario, lugar_resena) 
                   VALUES (?, ?, ?, ?)`;
    
    db.query(query, 
        [estrellas, desc_resena, usuario, lugar_resena], 
        (err, result) => {
            if (err) {
                console.error('Error al crear reseña:', err);
                return res.status(500).json({ error: 'Error al crear reseña' });
            }
            console.log('✅ Reseña creada por:', usuario, 'para:', lugar_resena);
            res.json({ 
                success: true, 
                message: 'Reseña creada exitosamente'
            });
        }
    );
});

// Obtener todas las reseñas
app.get('/api/resenas', (req, res) => {
    db.query('SELECT * FROM resena ORDER BY estrellas DESC', 
        (err, results) => {
            if (err) {
                console.error('Error al obtener reseñas:', err);
                return res.status(500).json({ error: 'Error al obtener reseñas' });
            }
            res.json(results);
        }
    );
});

// Ruta principal
app.get('/', (req, res) => {
    res.send(`
        <h1>🏛️ API ViveGDL</h1>
        <p>El servidor está funcionando correctamente</p>
        <ul>
            <li><a href="/login.html">Ir a la aplicación</a></li>
        </ul>
    `);
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
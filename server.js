const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  db.get(
    `SELECT id, username, nombre FROM usuarios WHERE username = ? AND password = ?`,
    [username, password],
    (err, user) => {
      if (err) {
        return res.status(500).json({ ok: false, message: 'Error en base de datos' });
      }
      if (!user) {
        return res.status(401).json({ ok: false, message: 'Usuario o contraseña incorrectos' });
      }
      return res.json({ ok: true, user });
    }
  );
});

app.get('/api/menu', (req, res) => {
  const itemsMenu = [
    {
      id: 'ejercicio-1',
      titulo: 'Ejercicio 1: Operaciones y Promedio',
      descripcion: 'Calcula suma y promedio de dos números con validación.',
      tipo: 'ejercicio'
    },
    {
      id: 'ejercicio-2',
      titulo: 'Ejercicio 2: Análisis de Lista Numérica',
      descripcion: 'Procesa una lista separada por comas y obtiene cantidad y valor máximo.',
      tipo: 'ejercicio'
    },
    {
      id: 'formulario-multipagina',
      titulo: 'Formulario Multipágina (Base de Datos)',
      descripcion: 'Captura información en 3 pasos y guarda en la base de datos.',
      tipo: 'formulario'
    }
  ];

  res.json({ ok: true, items: itemsMenu });
});

app.post('/api/solicitudes', (req, res) => {
  const {
    usuario_id,
    nombre_completo,
    correo,
    programa_academico,
    modalidad,
    observaciones
  } = req.body;

  if (!nombre_completo || !correo || !programa_academico || !modalidad) {
    return res.status(400).json({ ok: false, message: 'Completa todos los campos obligatorios' });
  }

  db.run(
    `INSERT INTO solicitudes
      (usuario_id, nombre_completo, correo, programa_academico, modalidad, observaciones)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      usuario_id || null,
      nombre_completo,
      correo,
      programa_academico,
      modalidad,
      observaciones || ''
    ],
    function (err) {
      if (err) {
        return res.status(500).json({ ok: false, message: 'Error al guardar en base de datos' });
      }
      return res.status(201).json({
        ok: true,
        id: this.lastID,
        message: 'Registro guardado correctamente en la base de datos'
      });
    }
  );
});

app.get('/api/solicitudes', (req, res) => {
  db.all(`SELECT * FROM solicitudes ORDER BY id DESC`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ ok: false, message: 'Error al leer registros' });
    }
    res.json({ ok: true, data: rows });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor INF5170-1 activo en http://localhost:${PORT}`);
});

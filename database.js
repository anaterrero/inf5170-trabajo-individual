const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'lab5170.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      nombre TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS solicitudes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER,
      nombre_completo TEXT NOT NULL,
      correo TEXT NOT NULL,
      programa_academico TEXT NOT NULL,
      modalidad TEXT NOT NULL,
      observaciones TEXT,
      creado_en DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  db.run(
    `INSERT OR IGNORE INTO usuarios (username, password, nombre) VALUES (?, ?, ?)`,
    ['estudiante5170', 'UASD2026!', 'Estudiante INF5170']
  );
});

module.exports = db;

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'lab5170.db');

let sqlDb = null;
const readyPromise = (async () => {
  const SQL = await initSqlJs();
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    sqlDb = new SQL.Database(fileBuffer);
  } else {
    sqlDb = new SQL.Database();
  }

  sqlDb.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      nombre TEXT NOT NULL
    )
  `);

  sqlDb.run(`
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

  sqlDb.run(
    `INSERT OR IGNORE INTO usuarios (username, password, nombre) VALUES (?, ?, ?)`,
    ['estudiante5170', 'UASD2026!', 'Estudiante INF5170']
  );

  saveToDisk();
  return sqlDb;
})();

function saveToDisk() {
  if (!sqlDb) return;
  const data = sqlDb.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

function rowsToObjects(result) {
  if (!result || result.length === 0) return [];
  const { columns, values } = result[0];
  return values.map((row) => {
    const obj = {};
    columns.forEach((col, idx) => {
      obj[col] = row[idx];
    });
    return obj;
  });
}

const db = {
  serialize(fn) {
    readyPromise.then(() => {
      if (typeof fn === 'function') fn();
    });
  },
  run(sql, params = [], callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    readyPromise
      .then(() => {
        sqlDb.run(sql, params);
        saveToDisk();
        const lastID = sqlDb.exec('SELECT last_insert_rowid() AS id')[0]?.values?.[0]?.[0] ?? null;
        const changes = sqlDb.getRowsModified();
        if (callback) callback.call({ lastID, changes }, null);
      })
      .catch((err) => {
        if (callback) callback(err);
      });
  },
  get(sql, params = [], callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    readyPromise
      .then(() => {
        const stmt = sqlDb.prepare(sql);
        stmt.bind(params);
        let row = null;
        if (stmt.step()) {
          row = stmt.getAsObject();
        }
        stmt.free();
        if (callback) callback(null, row);
      })
      .catch((err) => {
        if (callback) callback(err);
      });
  },
  all(sql, params = [], callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    readyPromise
      .then(() => {
        const stmt = sqlDb.prepare(sql);
        stmt.bind(params);
        const rows = [];
        while (stmt.step()) {
          rows.push(stmt.getAsObject());
        }
        stmt.free();
        if (callback) callback(null, rows);
      })
      .catch((err) => {
        if (callback) callback(err);
      });
  }
};

module.exports = db;

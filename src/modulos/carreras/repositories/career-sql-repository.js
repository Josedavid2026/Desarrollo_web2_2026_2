// Repositorio de carreras con la base de datos: todo el SQL de la tabla carreras está aquí.
// Tiene los mismos métodos que CareerMemoryRepository, pero todos son async.
const db = require("../../../db");
const initialCareers = require("../data/careers.json");
const normalizeText = require("../utils/normalize-text.js");

// INSERT OR IGNORE: si el nombre ya existe (UNIQUE) no se guarda y RETURNING no devuelve nada.
const INSERT_CAREER = `INSERT OR IGNORE INTO carreras (nombre, nivel, modalidad, snies, titulo, descripcion, url)
  VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *`;

// Los datos van en args, en el mismo orden de las columnas. Lo que no llega se guarda como null.
function toArgs({ nombre, nivel, modalidad = null, snies = null, titulo = null, descripcion = null, url = null }) {
  return [nombre, nivel, modalidad, snies, titulo, descripcion, url];
}

// La tabla se crea una sola vez, al cargar el archivo.
// Si está vacía, se llena con las carreras de data/careers.json.
async function createTable() {
  await db.execute(`CREATE TABLE IF NOT EXISTS carreras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    nivel TEXT,
    modalidad TEXT,
    snies TEXT,
    titulo TEXT,
    descripcion TEXT,
    url TEXT
  )`);

  const { rows } = await db.execute("SELECT COUNT(*) AS total FROM carreras");
  if (rows[0].total > 0) return;

  for (const career of initialCareers) {
    await db.execute({ sql: INSERT_CAREER, args: toArgs(career) });
  }
}

const tableReady = createTable();

class CareerSqlRepository {
  async getAll() {
    await tableReady;
    const { rows } = await db.execute("SELECT * FROM carreras ORDER BY id");
    return rows;
  }

  // Convierte el ID recibido por la ruta (texto) a número y lo busca en la tabla.
  async getById(id) {
    await tableReady;
    const numericId = Number(id);

    // Un id que no es un número entero (por ejemplo "abc") no puede existir.
    if (!Number.isInteger(numericId)) {
      throw this.notFoundError(id);
    }

    const { rows } = await db.execute({ sql: "SELECT * FROM carreras WHERE id = ?", args: [numericId] });
    if (!rows[0]) {
      throw this.notFoundError(id);
    }
    return rows[0];
  }

  // No distingue mayúsculas ni tildes: "gestion" encuentra "Gestión".
  // SQL no ignora las tildes, por eso se filtra con normalizeText.
  async getByName(name) {
    const search = normalizeText(name);
    const careers = await this.getAll();
    return careers.filter((career) => normalizeText(career.nombre).includes(search));
  }

  // Filtra por nivel de formación, por ejemplo "tecnologico".
  async getByLevel(level) {
    const search = normalizeText(level);
    const careers = await this.getAll();
    return careers.filter((career) => normalizeText(career.nivel) === search);
  }

  // Guarda la carrera; la base de datos le asigna el ID (AUTOINCREMENT).
  async create(careerData) {
    await tableReady;
    const { rows } = await db.execute({ sql: INSERT_CAREER, args: toArgs(careerData) });
    if (!rows[0]) {
      throw this.conflictError(careerData.nombre);
    }
    return rows[0];
  }

  // PUT reemplaza los datos de la carrera existente, conservando su ID.
  async update(id, careerData) {
    const career = await this.getById(id);
    const { rows } = await db.execute({
      sql: `UPDATE OR IGNORE carreras
        SET nombre = ?, nivel = ?, modalidad = ?, snies = ?, titulo = ?, descripcion = ?, url = ?
        WHERE id = ? RETURNING *`,
      args: [...toArgs(careerData), career.id],
    });
    if (!rows[0]) {
      throw this.conflictError(careerData.nombre);
    }
    return rows[0];
  }

  // Elimina la carrera y devuelve la que se eliminó.
  async delete(id) {
    const career = await this.getById(id);
    await db.execute({ sql: "DELETE FROM carreras WHERE id = ?", args: [career.id] });
    return career;
  }

  notFoundError(id) {
    const error = new Error(`No existe una carrera con el id ${id}`);
    error.status = 404;
    return error;
  }

  // El nombre es UNIQUE: no puede haber dos carreras con el mismo nombre.
  conflictError(nombre) {
    const error = new Error(`Ya existe una carrera llamada ${nombre}`);
    error.status = 409;
    return error;
  }
}

module.exports = CareerSqlRepository;

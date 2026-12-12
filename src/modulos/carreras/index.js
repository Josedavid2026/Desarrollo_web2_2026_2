// Módulo de carreras (grupo de Carreras). Se monta en /api/carreras.
// Viene del repositorio CARRERAS: se conservan sus archivos y su estructura.
const express = require("express");

const CareerSqlRepository = require("./repositories/career-sql-repository.js");
const createCareerRouter = require("./routes/careers.js");
const validateCareer = require("./middleware/validate-career.js");
const errorHandler = require("./middleware/error-handler.js");

const router = express.Router();

// Las carreras se guardan en la base de datos del proyecto (tabla carreras).
// El router recibe el repositorio por parámetro: pasar de memoria a la base de datos
// fue cambiar CareerMemoryRepository por CareerSqlRepository en esta línea.
const careerRepository = new CareerSqlRepository();

// Antes de llegar al router de carreras pasa por el middleware validateCareer.
router.use("/", validateCareer, createCareerRouter({ careerRepository }));

// Los errores de este módulo se responden con su propio formato.
router.use(errorHandler);

module.exports = router;

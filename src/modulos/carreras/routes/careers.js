const express = require("express");

/**
 * Crea un router para manejar las rutas de las carreras de la UTAP.
 * El repositorio es async (consulta la base de datos), por eso cada ruta
 * espera su respuesta con await. Si el repositorio lanza un error
 * (por ejemplo 404), Express 5 lo envía solo al middleware errorHandler.
 * @param {Object} options - Opciones para configurar el router.
 * @param {Object} options.careerRepository - Repositorio que maneja las carreras en la base de datos.
 * @returns {Object} - Router configurado.
 */
function createCareerRouter({ careerRepository }) {
  const router = express.Router();

  // GET /careers devuelve todas las carreras.
  router.get("/", async (_req, res) => {
    res.json(await careerRepository.getAll());
  });

  // Las rutas con texto fijo (nombre, nivel) van antes de /:id
  // para que Express no confunda "nombre" con un ID.
  router.get("/nombre/:nombre", async (req, res) => {
    res.json(await careerRepository.getByName(req.params.nombre));
  });

  router.get("/nivel/:nivel", async (req, res) => {
    res.json(await careerRepository.getByLevel(req.params.nivel));
  });

  // El parámetro :id se obtiene desde req.params.id.
  router.get("/:id", async (req, res) => {
    res.json(await careerRepository.getById(req.params.id));
  });

  // POST /careers crea una carrera. Recibe por body un objeto JSON con sus datos.
  router.post("/", async (req, res) => {
    res.status(201).json(await careerRepository.create(req.body));
  });

  // PUT /careers/:id reemplaza los datos de una carrera existente.
  router.put("/:id", async (req, res) => {
    res.json(await careerRepository.update(req.params.id, req.body));
  });

  // DELETE /careers/:id elimina una carrera y devuelve la que se eliminó.
  router.delete("/:id", async (req, res) => {
    res.json(await careerRepository.delete(req.params.id));
  });

  return router;
}

module.exports = createCareerRouter;

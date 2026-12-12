import express from 'express'
import ErrorHttp from '../../compartido/ErrorHttp.js'

// Express 5 atrapa solo los errores de las funciones async y los manda a
// manejadorErrores (compartido/errores.js), asi que no hace falta envolverlas.

export const createChatApi = (users) => {
  const router = express.Router()
  router.use(express.json())

  // TODO: login temporal, solo con el correo y sin contraseña.
  // Se cambia cuando el otro grupo termine el login real.
  router.post('/login', async (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase()
    const user = await users.findByEmail(email)
    if (!user) throw new ErrorHttp(401, 'Ese correo no está en el directorio')
    res.json(user)
  })

  router.get('/users', async (req, res) => {
    res.json(await users.findAll())
  })

  return router
}

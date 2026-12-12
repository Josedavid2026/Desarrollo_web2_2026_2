import { test } from 'node:test'
import assert from 'node:assert/strict'

import {
  GENERAL, careerRoom, directRoom, parseRoom, canAccess, deliveryRooms, directPartner
} from '../shared/rooms.js'

const ana = { id: 1, careerId: 10 }
const carlos = { id: 2, careerId: 20 }

test('todos pueden usar el canal general', () => {
  assert.equal(canAccess(ana, GENERAL), true)
})

test('solo los de la carrera entran a su canal', () => {
  assert.equal(canAccess(ana, careerRoom(10)), true)
  assert.equal(canAccess(carlos, careerRoom(10)), false)
})

test('el mensaje directo es el mismo sin importar el orden', () => {
  assert.equal(directRoom(2, 1), directRoom(1, 2))
})

test('solo los dos participantes ven un mensaje directo', () => {
  const room = directRoom(1, 2)
  assert.equal(canAccess(ana, room), true)
  assert.equal(canAccess(carlos, room), true)
  assert.equal(canAccess({ id: 3, careerId: 10 }, room), false)
})

test('no se permiten mensajes directos a uno mismo ni salas inventadas', () => {
  assert.equal(canAccess(ana, directRoom(1, 1)), false)
  assert.equal(canAccess(ana, 'secreta'), false)
  assert.equal(canAccess(ana, null), false)
})

test('un mensaje directo se entrega a la sala privada de cada participante', () => {
  assert.deepEqual(deliveryRooms(directRoom(1, 2)), ['user:1', 'user:2'])
  assert.deepEqual(deliveryRooms(GENERAL), [GENERAL])
})

test('se obtiene el otro participante de un mensaje directo', () => {
  assert.equal(directPartner(directRoom(1, 2), 1), 2)
  assert.equal(directPartner(GENERAL, 1), null)
})

test('parseRoom devuelve null con salas inválidas', () => {
  // Arrange: salas que no siguen las reglas de shared/rooms.js
  const invalidas = [
    'secreta', // nombre inventado
    'career:', // carrera sin id
    'career:abc', // id que no es número
    'dm:1', // directo con un solo participante
    'dm:1-2-3', // directo con tres participantes
    'General', // mayúscula: no es la sala general
    ' general', // con espacio
    '',
    null,
    undefined,
    42
  ]

  // Act: interpretar cada sala
  const resultados = invalidas.map(parseRoom)

  // Assert: ninguna se reconoce
  for (const resultado of resultados) assert.equal(resultado, null)
})

test('un mensaje de carrera se entrega a la sala de esa carrera', () => {
  // Arrange: la sala de la carrera de ana
  const sala = careerRoom(10)

  // Act: preguntar a qué salas se manda el mensaje
  const resultado = deliveryRooms(sala)

  // Assert: se manda a la misma sala, no a salas privadas
  assert.deepEqual(resultado, ['career:10'])
})

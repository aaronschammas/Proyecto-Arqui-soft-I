import api from './axios'

export const getMisReservas = () =>
  api.get('/reservas/mias')

export const createReserva = (datos) =>
  api.post('/reservas', datos)

export const cancelReserva = (id) =>
  api.delete(`/reservas/${id}`)

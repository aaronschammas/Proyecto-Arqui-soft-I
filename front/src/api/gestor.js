import api from './axios'

export const getAlojamientosGestor = () =>
  api.get('/gestor/alojamientos')

export const createAlojamientoGestor = (datos) =>
  api.post('/gestor/alojamientos', datos)

export const updateAlojamientoGestor = (id, datos) =>
  api.put(`/gestor/alojamientos/${id}`, datos)

export const deleteAlojamientoGestor = (id) =>
  api.delete(`/gestor/alojamientos/${id}`)

export const switchMode = () =>
  api.post('/super/switch')

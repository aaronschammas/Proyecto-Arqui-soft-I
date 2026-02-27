import api from './axios'

export const getAlojamientos = (filtros = {}) =>
  api.get('/alojamientos', { params: filtros })

export const getAlojamientoById = (id) =>
  api.get(`/alojamientos/${id}`)

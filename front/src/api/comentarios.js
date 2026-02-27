import api from './axios'

export const getComentarios = (alojamientoID) =>
  api.get(`/alojamientos/${alojamientoID}/comentarios`)

export const createComentario = (alojamientoID, datos) =>
  api.post(`/alojamientos/${alojamientoID}/comentarios`, datos)

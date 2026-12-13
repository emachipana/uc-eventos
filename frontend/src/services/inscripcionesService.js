import { api } from './api';

export const inscripcionesService = {
  async enroll(payload) {
    const { data } = await api.post('/inscripciones', payload);
    return data;
  },

  async getMine() {
    const { data } = await api.get('/inscripciones/mias');
    return data;
  },
};

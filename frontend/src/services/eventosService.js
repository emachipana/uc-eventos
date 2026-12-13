import { api } from './api';

export const eventosService = {
  async list({ search = '', tipo = '' } = {}) {
    const params = {};
    if (search.trim()) {
      params.search = search.trim();
    }
    if (tipo) {
      params.tipo = tipo;
    }

    const { data } = await api.get('/eventos', { params });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/eventos/${id}`);
    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/eventos/${id}`);
    return data;
  },
};

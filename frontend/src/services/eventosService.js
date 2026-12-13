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

  async getEnrolled(id) {
    const { data } = await api.get(`/eventos/${id}/inscritos`);
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/eventos', payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/eventos/${id}`, payload);
    return data;
  },

  async remove(id) {
    const { data } = await api.delete(`/eventos/${id}`);
    return data;
  },
};

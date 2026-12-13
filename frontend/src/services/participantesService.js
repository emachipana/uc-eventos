import { api } from './api';

export const participantesService = {
  async list({ search = '' } = {}) {
    const params = {};
    if (search.trim()) {
      params.search = search.trim();
    }

    const { data } = await api.get('/participantes', { params });
    return data;
  },

  async create(payload) {
    const { data } = await api.post('/participantes', payload);
    return data;
  },
};

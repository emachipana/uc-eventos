import {
  api,
  extractErrorMessage,
  setUnauthorizedHandler,
  TOKEN_KEY,
} from '../services/api';

jest.mock('../config/env', () => ({
  ENV: {
    API_URL: 'http://localhost:5000/api',
  },
}));

describe('services/api', () => {
  beforeEach(() => {
    localStorage.clear();
    setUnauthorizedHandler(null);
  });

  it('usa la URL base configurada en env.js', () => {
    expect(api.defaults.baseURL).toBe('http://localhost:5000/api');
  });

  it('extrae el mensaje de error del formato { error } del backend', () => {
    expect(
      extractErrorMessage({ response: { data: { error: 'Sin cupos disponibles' } } })
    ).toBe('Sin cupos disponibles');

    expect(extractErrorMessage({ message: 'Network Error' })).toBe(
      'No se pudo conectar con el servidor'
    );

    expect(extractErrorMessage(null, 'Error por defecto')).toBe('Error por defecto');
  });

  it('agrega el header Authorization cuando hay token en localStorage', () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-demo-123');
    const requestHandler = api.interceptors.request.handlers[0].fulfilled;
    const config = requestHandler({ headers: {} });

    expect(config.headers.Authorization).toBe('Bearer jwt-demo-123');
  });

  it('limpia el token y llama al manejador de 401 cuando la API responde 401', async () => {
    const onUnauthorized = jest.fn();
    setUnauthorizedHandler(onUnauthorized);
    localStorage.setItem(TOKEN_KEY, 'jwt-expirado');

    const responseErrorHandler = api.interceptors.response.handlers[0].rejected;
    const error401 = { response: { status: 401 } };

    await expect(responseErrorHandler(error401)).rejects.toBe(error401);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});

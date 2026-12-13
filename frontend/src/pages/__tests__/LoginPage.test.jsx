import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { TOKEN_KEY } from '../../services/api';
import { theme } from '../../theme/theme';
import { LoginPage } from '../LoginPage';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/authService', () => ({
  authService: {
    login: jest.fn(),
    me: jest.fn(),
  },
}));

const renderLogin = () =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/eventos" element={<h1>Catálogo Participante</h1>} />
            <Route path="/admin/eventos" element={<h1>Panel Admin Eventos</h1>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    </ThemeProvider>
  );

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('muestra errores de validación en cliente cuando los campos son inválidos', async () => {
    renderLogin();

    fireEvent.change(screen.getByLabelText('Correo institucional'), {
      target: { value: 'correo-invalido' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(
      await screen.findByText('Ingresa un correo institucional válido')
    ).toBeInTheDocument();
    expect(screen.getByText('La contraseña es requerida')).toBeInTheDocument();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('redirige a /eventos tras login exitoso como PARTICIPANTE', async () => {
    authService.login.mockResolvedValue({
      token: 'jwt-part-123',
      usuario: {
        id: 2,
        nombre: 'Ana Torres',
        correo: 'ana.torres@universidad.edu',
        rol: 'PARTICIPANTE',
      },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText('Correo institucional'), {
      target: { value: 'ana.torres@universidad.edu' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'U2024001' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Catálogo Participante')).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-part-123');
  });

  it('redirige a /admin/eventos tras login exitoso como ADMIN', async () => {
    authService.login.mockResolvedValue({
      token: 'jwt-admin-123',
      usuario: {
        id: 1,
        nombre: 'Administrador General',
        correo: 'admin@universidad.edu',
        rol: 'ADMIN',
      },
    });

    renderLogin();

    fireEvent.change(screen.getByLabelText('Correo institucional'), {
      target: { value: 'admin@universidad.edu' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'Admin123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByText('Panel Admin Eventos')).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-admin-123');
  });

  it('muestra estado de carga y mensaje de error del backend cuando falla el login', async () => {
    let rejectLogin;
    authService.login.mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectLogin = reject;
        })
    );

    renderLogin();

    fireEvent.change(screen.getByLabelText('Correo institucional'), {
      target: { value: 'ana.torres@universidad.edu' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'wrong-pass' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(screen.getByRole('button', { name: /Ingresando/i })).toBeDisabled();

    rejectLogin({
      response: { data: { error: 'Credenciales inválidas' } },
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Credenciales inválidas'
    );
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Ingresar' })).not.toBeDisabled();
    });
  });
});

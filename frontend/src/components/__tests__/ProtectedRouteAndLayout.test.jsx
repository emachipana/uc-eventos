import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import { AuthProvider } from '../../context/AuthContext';
import { TOKEN_KEY } from '../../services/api';
import { authService } from '../../services/authService';
import { theme } from '../../theme/theme';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/authService', () => ({
  authService: {
    login: jest.fn(),
    me: jest.fn(),
  },
}));

const renderAppAt = (initialEntry) =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </ThemeProvider>
  );

describe('ProtectedRoute, Layout y cierre de sesión', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('redirige a /login cuando no hay sesión activa', async () => {
    renderAppAt('/eventos');
    expect(
      await screen.findByRole('heading', { name: 'Iniciar sesión' })
    ).toBeInTheDocument();
  });

  it('rehidrata la sesión con /auth/me y bloquea rutas de admin para PARTICIPANTE', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-part');
    authService.me.mockResolvedValue({
      id: 2,
      nombre: 'Ana Torres',
      correo: 'ana.torres@universidad.edu',
      rol: 'PARTICIPANTE',
    });

    renderAppAt('/admin/eventos');

    expect(
      await screen.findByRole('heading', { name: 'Usuario · Catálogo de eventos' })
    ).toBeInTheDocument();
    expect(screen.getByText('Participante')).toBeInTheDocument();
    expect(screen.getByText('Ana Torres')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Eventos' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Mis eventos' })).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Participantes' })
    ).not.toBeInTheDocument();
  });

  it('muestra barra de navegación de ADMIN, redirige rol incorrecto y cierra sesión', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-admin');
    authService.me.mockResolvedValue({
      id: 1,
      nombre: 'Administrador General',
      correo: 'admin@universidad.edu',
      rol: 'ADMIN',
    });

    renderAppAt('/eventos');

    expect(
      await screen.findByRole('heading', { name: 'Admin · Eventos' })
    ).toBeInTheDocument();
    expect(screen.getByText('Administrador')).toBeInTheDocument();
    expect(screen.getByText('Administrador General')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Eventos' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Participantes' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    expect(
      await screen.findByRole('heading', { name: 'Iniciar sesión' })
    ).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });
});

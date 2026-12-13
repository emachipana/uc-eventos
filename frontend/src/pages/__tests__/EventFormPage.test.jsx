import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { eventosService } from '../../services/eventosService';
import { theme } from '../../theme/theme';
import { EventFormPage } from '../EventFormPage';

jest.mock('../../config/env', () => ({
  ENV: { API_URL: 'http://localhost:5000/api' },
}));

jest.mock('../../services/eventosService', () => ({
  eventosService: {
    list: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
}));

const renderForm = (initialEntry = '/admin/eventos/nuevo') =>
  render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/admin/eventos/nuevo" element={<EventFormPage />} />
          <Route path="/admin/eventos/:id/editar" element={<EventFormPage />} />
          <Route path="/admin/eventos" element={<h1>Lista Admin Eventos</h1>} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );

describe('EventFormPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('valida campos obligatorios, formato de hora, cupos enteros >= 1 y longitud máxima', async () => {
    renderForm('/admin/eventos/nuevo');

    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'A'.repeat(121) },
    });
    fireEvent.change(screen.getByLabelText('Cupos'), {
      target: { value: '0' },
    });
    fireEvent.change(screen.getByLabelText('Hora'), {
      target: { value: '25:99' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar evento' }));

    expect(
      await screen.findByText('El nombre no puede superar los 120 caracteres')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Los cupos deben ser un número entero mayor o igual a 1')
    ).toBeInTheDocument();
    expect(screen.getByText('La fecha es obligatoria')).toBeInTheDocument();
    expect(
      screen.getByText('La hora debe tener el formato HH:mm (ej. 14:30)')
    ).toBeInTheDocument();
    expect(screen.getByText('El lugar es obligatorio')).toBeInTheDocument();
    expect(eventosService.create).not.toHaveBeenCalled();
  });

  it('crea un evento nuevo y redirige a /admin/eventos', async () => {
    eventosService.create.mockResolvedValue({ id: 10 });

    renderForm('/admin/eventos/nuevo');

    expect(
      screen.getByRole('heading', { name: 'Registrar evento' })
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'Taller de Testing' },
    });
    fireEvent.change(screen.getByLabelText('Tipo'), {
      target: { value: 'TALLER' },
    });
    fireEvent.change(screen.getByLabelText('Cupos'), {
      target: { value: '25' },
    });
    fireEvent.change(screen.getByLabelText('Fecha'), {
      target: { value: '2027-04-10' },
    });
    fireEvent.change(screen.getByLabelText('Hora'), {
      target: { value: '15:30' },
    });
    fireEvent.change(screen.getByLabelText('Lugar'), {
      target: { value: 'Laboratorio 2' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Guardar evento' }));

    await waitFor(() => {
      expect(eventosService.create).toHaveBeenCalledWith({
        nombre: 'Taller de Testing',
        tipo: 'TALLER',
        cupos: 25,
        fecha: '2027-04-10T00:00:00.000Z',
        hora: '15:30',
        lugar: 'Laboratorio 2',
        descripcion: null,
      });
    });

    expect(
      await screen.findByText('Lista Admin Eventos')
    ).toBeInTheDocument();
  });

  it('carga datos en modo edición y muestra el error del backend (409) si fallan los cupos', async () => {
    eventosService.getById.mockResolvedValue({
      id: 5,
      nombre: 'Seminario IA',
      tipo: 'SEMINARIO',
      cupos: 20,
      fecha: '2027-05-12T00:00:00.000Z',
      hora: '18:00',
      lugar: 'Aula Magna',
      descripcion: 'Descripción inicial',
    });

    eventosService.update.mockRejectedValue({
      response: {
        status: 409,
        data: {
          error:
            'No se pueden reducir los cupos por debajo de los inscritos actuales (15)',
        },
      },
    });

    renderForm('/admin/eventos/5/editar');

    expect(
      await screen.findByRole('heading', { name: 'Actualizar evento' })
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toHaveValue('Seminario IA');
    expect(screen.getByLabelText('Fecha')).toHaveValue('2027-05-12');

    fireEvent.change(screen.getByLabelText('Cupos'), {
      target: { value: '10' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar evento' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pueden reducir los cupos por debajo de los inscritos actuales (15)'
    );
  });
});

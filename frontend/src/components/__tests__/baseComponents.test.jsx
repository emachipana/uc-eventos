import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { CapacityBar } from '../CapacityBar';
import { EmptyState } from '../EmptyState';
import { ErrorAlert } from '../ErrorAlert';
import { EventTypeChip } from '../EventTypeChip';
import { Loading } from '../Loading';
import { theme } from '../../theme/theme';

const renderWithTheme = (ui) =>
  render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

describe('Componentes base del Módulo 0', () => {
  describe('EventTypeChip', () => {
    it('muestra la etiqueta en español y los colores del tema para cada tipo', () => {
      const { rerender } = renderWithTheme(<EventTypeChip type="CONFERENCIA" />);
      let chip = screen.getByText('Conferencia');
      expect(chip).toHaveStyle(`color: ${theme.colors.evento.conferencia.text}`);

      rerender(
        <ThemeProvider theme={theme}>
          <EventTypeChip type="TALLER" />
        </ThemeProvider>
      );
      chip = screen.getByText('Taller');
      expect(chip).toHaveStyle(`color: ${theme.colors.evento.taller.text}`);

      rerender(
        <ThemeProvider theme={theme}>
          <EventTypeChip type="SEMINARIO" />
        </ThemeProvider>
      );
      chip = screen.getByText('Seminario');
      expect(chip).toHaveStyle(`color: ${theme.colors.evento.seminario.text}`);
    });
  });

  describe('CapacityBar', () => {
    it('calcula el porcentaje de ocupación y muestra el texto de cupos', () => {
      renderWithTheme(
        <CapacityBar occupied={30} total={40} label="10 cupos disponibles" />
      );

      expect(screen.getByText('10 cupos disponibles')).toBeInTheDocument();
      const bar = screen.getByRole('progressbar');
      expect(bar).toHaveAttribute('aria-valuenow', '75');
    });
  });

  describe('EmptyState', () => {
    it('muestra título, mensaje y acción opcional', () => {
      renderWithTheme(
        <EmptyState
          title="No hay eventos"
          message="Prueba limpiando los filtros."
          action={<button type="button">Limpiar</button>}
        />
      );

      expect(screen.getByText('No hay eventos')).toBeInTheDocument();
      expect(screen.getByText('Prueba limpiando los filtros.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Limpiar' })).toBeInTheDocument();
    });
  });

  describe('Loading', () => {
    it('muestra indicador accesible con mensaje', () => {
      renderWithTheme(<Loading message="Cargando eventos..." />);
      expect(screen.getByRole('status')).toBeInTheDocument();
      expect(screen.getByText('Cargando eventos...')).toBeInTheDocument();
    });
  });

  describe('ErrorAlert', () => {
    it('no renderiza nada si no hay mensaje y permite cerrar cuando hay mensaje', () => {
      const { container, rerender } = renderWithTheme(<ErrorAlert message="" />);
      expect(container.firstChild).toBeNull();

      const onDismiss = jest.fn();
      rerender(
        <ThemeProvider theme={theme}>
          <ErrorAlert message="Credenciales inválidas" onDismiss={onDismiss} />
        </ThemeProvider>
      );

      expect(screen.getByRole('alert')).toHaveTextContent('Credenciales inválidas');
      fireEvent.click(screen.getByLabelText('Close'));
      expect(onDismiss).toHaveBeenCalledTimes(1);
    });
  });
});

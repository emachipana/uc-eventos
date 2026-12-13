import { ThemeProvider } from '@emotion/react';
import styled from '@emotion/styled';
import { render, screen } from '@testing-library/react';
import { theme } from '../theme/theme';

const TituloPrueba = styled.h1`
  color: ${({ theme: t }) => t.colors.primary};
  font-family: ${({ theme: t }) => t.fonts.heading};
`;

describe('ThemeProvider smoke test', () => {
  it('renderiza un componente estilizado recibiendo el tema', () => {
    render(
      <ThemeProvider theme={theme}>
        <TituloPrueba>EventosUC</TituloPrueba>
      </ThemeProvider>
    );

    const heading = screen.getByRole('heading', { name: 'EventosUC' });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveStyle(`color: ${theme.colors.primary}`);
  });
});

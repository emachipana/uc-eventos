import styled from '@emotion/styled';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Badge, Button, Container } from 'reactstrap';
import { getHomeRouteByRole, useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

const PageWrapper = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: ${({ theme }) => theme.colors.background};
`;

const TopBar = styled.header`
  background-color: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  position: sticky;
  top: 0;
  z-index: 100;
`;

const TopBarInner = styled(Container)`
  max-width: 1200px;
  min-height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
`;

const LogoLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  text-decoration: none;
`;

const NavTabs = styled.nav`
  display: flex;
  align-items: stretch;
  gap: 2rem;
  height: 72px;
`;

const TabLink = styled(NavLink)`
  display: inline-flex;
  align-items: center;
  font-size: 0.95rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.textMuted};
  border-bottom: 2px solid transparent;
  padding: 0 0.25rem;
  transition: color 0.15s ease, border-color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.textPrimary};
  }

  &.active {
    color: ${({ theme }) => theme.colors.textPrimary};
    font-weight: 600;
    border-bottom-color: ${({ theme }) => theme.colors.primary};
  }
`;

const UserArea = styled.div`
  display: flex;
  align-items: center;
  gap: 0.85rem;
`;

const RoleBadge = styled(Badge, {
  shouldForwardProp: (prop) => !prop.startsWith('$'),
})`
  background-color: ${({ theme, $isAdmin }) =>
    $isAdmin ? theme.colors.evento.conferencia.bg : theme.colors.evento.taller.bg} !important;
  color: ${({ theme, $isAdmin }) =>
    $isAdmin ? theme.colors.evento.conferencia.text : theme.colors.evento.taller.text} !important;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.35rem 0.75rem;
  border-radius: ${({ theme }) => theme.radii.pill};
`;

const UserName = styled.span`
  font-size: 0.9375rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.textPrimary};

  @media (max-width: 768px) {
    display: none;
  }
`;

const LogoutButton = styled(Button)`
  height: 38px;
  padding: 0 1rem;
  font-size: 0.875rem;
  border-radius: ${({ theme }) => theme.radii.md};
  border-color: ${({ theme }) => theme.colors.borderInput};
  color: ${({ theme }) => theme.colors.textPrimary};
  background-color: ${({ theme }) => theme.colors.surface};

  &:hover {
    background-color: ${({ theme }) => theme.colors.background};
    border-color: ${({ theme }) => theme.colors.navy};
    color: ${({ theme }) => theme.colors.navy};
  }
`;

const MainContent = styled(Container)`
  max-width: 1200px;
  flex: 1;
  padding-top: 2rem;
  padding-bottom: 3rem;
`;

const NAV_TABS_BY_ROLE = {
  PARTICIPANTE: [
    { to: '/eventos', label: 'Eventos' },
    { to: '/mis-eventos', label: 'Mis eventos' },
  ],
  ADMIN: [
    { to: '/admin/eventos', label: 'Eventos' },
    { to: '/admin/participantes', label: 'Participantes' },
  ],
};

export function Layout({ children }) {
  const { user, logout } = useAuth();
  const tabs = NAV_TABS_BY_ROLE[user?.rol] || [];
  const isAdmin = user?.rol === 'ADMIN';
  const roleLabel = isAdmin ? 'Administrador' : 'Participante';

  return (
    <PageWrapper>
      <TopBar>
        <TopBarInner>
          <LogoLink to={getHomeRouteByRole(user?.rol)} aria-label="Inicio EventosUC">
            <BrandLogo />
          </LogoLink>

          <NavTabs aria-label="Navegación principal">
            {tabs.map((tab) => (
              <TabLink key={tab.to} to={tab.to}>
                {tab.label}
              </TabLink>
            ))}
          </NavTabs>

          <UserArea>
            <RoleBadge pill $isAdmin={isAdmin}>
              {roleLabel}
            </RoleBadge>
            <UserName>{user?.nombre}</UserName>
            <LogoutButton outline type="button" onClick={logout}>
              Cerrar sesión
            </LogoutButton>
          </UserArea>
        </TopBarInner>
      </TopBar>

      <MainContent tag="main">{children || <Outlet />}</MainContent>
    </PageWrapper>
  );
}

import { useState } from 'react';
import styled from '@emotion/styled';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Button,
  Form,
  FormFeedback,
  FormGroup,
  Input,
  Label,
  Spinner,
} from 'reactstrap';
import { BrandLogo } from '../components/BrandLogo';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loading } from '../components/Loading';
import { getHomeRouteByRole, useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

const SplitContainer = styled.main`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;

  @media (max-width: 991px) {
    grid-template-columns: 1fr;
  }
`;

const LeftPanel = styled.section`
  background-color: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.surface};
  padding: 2.5rem 3.5rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  @media (max-width: 991px) {
    padding: 2rem 1.5rem;
    gap: 2rem;
  }
`;

const HeroContent = styled.div`
  max-width: 440px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const HeroTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.15;
  color: ${({ theme }) => theme.colors.surface};
  margin: 0;

  @media (max-width: 768px) {
    font-size: 1.875rem;
  }
`;

const HeroSubtitle = styled.p`
  font-size: 1rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.navySoft};
  margin: 0;
`;

const FooterNote = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.navyMuted};
  margin: 0;
`;

const RightPanel = styled.section`
  background-color: ${({ theme }) => theme.colors.surface};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2.5rem 1.5rem;
`;

const FormBox = styled.div`
  width: 100%;
  max-width: 400px;
`;

const FormTitle = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.625rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 0.25rem;
`;

const FormSubtitle = styled.p`
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin-bottom: 1.75rem;
`;

const FieldLabel = styled(Label)`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 0.45rem;
`;

const SubmitButton = styled(Button)`
  width: 100%;
  margin-top: 0.5rem;
`;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return <Loading message="Verificando sesión..." />;
  }

  if (user) {
    return <Navigate to={getHomeRouteByRole(user.rol)} replace />;
  }

  const validate = () => {
    const errors = {};
    const trimmedEmail = correo.trim();

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      errors.correo = 'Ingresa un correo institucional válido';
    }
    if (!password.trim()) {
      errors.password = 'La contraseña es requerida';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const loggedUser = await login({
        correo: correo.trim(),
        password,
      });
      navigate(getHomeRouteByRole(loggedUser.rol), { replace: true });
    } catch (err) {
      setServerError(
        extractErrorMessage(err, 'No se pudo iniciar sesión. Intenta nuevamente.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SplitContainer>
      <LeftPanel>
        <BrandLogo inverted />

        <HeroContent>
          <HeroTitle>Eventos académicos, en un solo lugar</HeroTitle>
          <HeroSubtitle>
            Inicia sesión usando tu correo institucional para consultar eventos,
            gestionar inscripciones o administrar la plataforma.
          </HeroSubtitle>
        </HeroContent>

        <FooterNote>Plataforma de eventos universitarios</FooterNote>
      </LeftPanel>

      <RightPanel>
        <FormBox>
          <FormTitle>Iniciar sesión</FormTitle>
          <FormSubtitle>Usa tu correo institucional</FormSubtitle>

          <ErrorAlert
            message={serverError}
            onDismiss={() => setServerError('')}
          />

          <Form onSubmit={handleSubmit} noValidate>
            <FormGroup>
              <FieldLabel for="login-correo">Correo institucional</FieldLabel>
              <Input
                id="login-correo"
                name="correo"
                type="email"
                placeholder="12345678@continental.edu.pe"
                value={correo}
                invalid={Boolean(fieldErrors.correo)}
                onChange={(e) => {
                  setCorreo(e.target.value);
                  if (fieldErrors.correo) {
                    setFieldErrors((prev) => ({ ...prev, correo: undefined }));
                  }
                }}
              />
              {fieldErrors.correo ? (
                <FormFeedback>{fieldErrors.correo}</FormFeedback>
              ) : null}
            </FormGroup>

            <FormGroup>
              <FieldLabel for="login-password">Contraseña</FieldLabel>
              <Input
                id="login-password"
                name="password"
                type="password"
                placeholder="*****************"
                value={password}
                invalid={Boolean(fieldErrors.password)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
              />
              {fieldErrors.password ? (
                <FormFeedback>{fieldErrors.password}</FormFeedback>
              ) : null}
            </FormGroup>

            <SubmitButton
              color="primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Spinner size="sm" aria-hidden="true" />
                  <span>Ingresando...</span>
                </>
              ) : (
                'Ingresar'
              )}
            </SubmitButton>
          </Form>
        </FormBox>
      </RightPanel>
    </SplitContainer>
  );
}

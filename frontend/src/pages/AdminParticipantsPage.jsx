import { useCallback, useEffect, useState } from 'react';
import styled from '@emotion/styled';
import {
  Alert,
  Button,
  Card,
  CardBody,
  Form,
  FormFeedback,
  FormGroup,
  Input,
  Label,
  Spinner,
  Table,
} from 'reactstrap';
import { EmptyState } from '../components/EmptyState';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loading } from '../components/Loading';
import { useDebounce } from '../hooks/useDebounce';
import { extractErrorMessage } from '../services/api';
import { participantesService } from '../services/participantesService';

const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 1.25rem;
`;

const SearchRow = styled.div`
  max-width: 340px;
  margin-bottom: 1.5rem;
`;

const SearchInput = styled(Input)`
  background-color: ${({ theme }) => theme.colors.surface};
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(290px, 1fr);
  gap: 1.5rem;
  align-items: start;

  @media (max-width: 991px) {
    grid-template-columns: 1fr;
  }
`;

const TableCard = styled(Card)`
  overflow: hidden;
`;

const StyledTable = styled(Table)`
  margin-bottom: 0;

  thead th {
    font-size: 0.85rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.textMuted};
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    background-color: ${({ theme }) => theme.colors.surface};
    padding: 1rem 1.25rem;
    white-space: nowrap;
  }

  tbody td {
    padding: 1rem 1.25rem;
    vertical-align: middle;
    border-color: ${({ theme }) => theme.colors.border};
    color: ${({ theme }) => theme.colors.textPrimary};
    font-size: 0.9375rem;
  }
`;

const NameCell = styled.td`
  font-weight: 600;
`;

const SideFormCard = styled(Card)`
  position: sticky;
  top: 96px;

  @media (max-width: 991px) {
    position: static;
  }
`;

const SideFormBody = styled(CardBody)`
  padding: 1.5rem;
`;

const SideFormTitle = styled.h2`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.25rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 1.15rem;
`;

const FieldLabel = styled(Label)`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 0.4rem;
`;

const SubmitButton = styled(Button)`
  width: 100%;
  margin-top: 0.5rem;
`;

const SuccessAlert = styled(Alert)`
  background-color: ${({ theme }) => theme.colors.evento.taller.bg};
  border: 1px solid ${({ theme }) => theme.colors.success};
  color: ${({ theme }) => theme.colors.success};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 0.875rem;
  font-weight: 500;
  margin-bottom: 1rem;
`;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_FORM = {
  nombre: '',
  codigo: '',
  correo: '',
};

export function AdminParticipantsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 400);

  const [participants, setParticipants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState('');

  const [formValues, setFormValues] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchParticipants = useCallback(async (search) => {
    setIsLoading(true);
    setListError('');
    try {
      const data = await participantesService.list({ search });
      setParticipants(data);
    } catch (err) {
      setListError(
        extractErrorMessage(err, 'No se pudieron cargar los participantes.')
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchParticipants(debouncedSearch);
  }, [debouncedSearch, fetchParticipants]);

  const handleFieldChange = (field) => (e) => {
    const val = e.target.value;
    setFormValues((prev) => ({ ...prev, [field]: val }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = () => {
    const errors = {};
    const nombre = formValues.nombre.trim();
    const codigo = formValues.codigo.trim();
    const correo = formValues.correo.trim();

    if (!nombre) {
      errors.nombre = 'El nombre es obligatorio';
    } else if (nombre.length > 120) {
      errors.nombre = 'El nombre no puede superar los 120 caracteres';
    }

    if (!codigo) {
      errors.codigo = 'El código es obligatorio';
    }

    if (!correo || !EMAIL_REGEX.test(correo)) {
      errors.correo = 'Ingresa un correo institucional válido';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMessage('');

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await participantesService.create({
        nombre: formValues.nombre.trim(),
        codigo: formValues.codigo.trim(),
        correo: formValues.correo.trim(),
      });
      setFormValues(INITIAL_FORM);
      setFieldErrors({});
      setSuccessMessage(
        'Participante registrado correctamente. Su contraseña inicial es su código.'
      );
      await fetchParticipants(debouncedSearch);
    } catch (err) {
      setFormError(
        extractErrorMessage(err, 'No se pudo registrar el participante.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section>
      <PageTitle>Participantes</PageTitle>

      <SearchRow>
        <SearchInput
          type="search"
          placeholder="Buscar participante"
          aria-label="Buscar participante"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </SearchRow>

      <ContentGrid>
        <div>
          <ErrorAlert
            message={listError}
            onDismiss={() => setListError('')}
          />

          {isLoading ? (
            <Loading message="Cargando participantes..." />
          ) : participants.length === 0 ? (
            <EmptyState
              title="No se encontraron participantes"
              message={
                searchTerm.trim()
                  ? 'No hay participantes que coincidan con tu búsqueda.'
                  : 'Aún no hay participantes registrados en la plataforma.'
              }
              action={
                searchTerm.trim() ? (
                  <Button
                    outline
                    type="button"
                    onClick={() => setSearchTerm('')}
                  >
                    Limpiar búsqueda
                  </Button>
                ) : null
              }
            />
          ) : (
            <TableCard>
              <StyledTable responsive hover>
                <thead>
                  <tr>
                    <th>Participante</th>
                    <th>Código</th>
                    <th>Correo institucional</th>
                    <th>Eventos inscritos</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((p) => (
                    <tr key={p.id}>
                      <NameCell>{p.nombre}</NameCell>
                      <td>{p.codigo}</td>
                      <td>{p.correo}</td>
                      <td>{p.eventosInscritos ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </StyledTable>
            </TableCard>
          )}
        </div>

        <SideFormCard>
          <SideFormBody>
            <SideFormTitle>Registrar participante</SideFormTitle>

            {successMessage ? (
              <SuccessAlert
                color="success"
                toggle={() => setSuccessMessage('')}
              >
                {successMessage}
              </SuccessAlert>
            ) : null}

            <ErrorAlert
              message={formError}
              onDismiss={() => setFormError('')}
            />

            <Form onSubmit={handleSubmit} noValidate>
              <FormGroup>
                <FieldLabel for="participant-nombre">Nombre</FieldLabel>
                <Input
                  id="participant-nombre"
                  name="nombre"
                  type="text"
                  placeholder="Nombre completo"
                  value={formValues.nombre}
                  invalid={Boolean(fieldErrors.nombre)}
                  onChange={handleFieldChange('nombre')}
                />
                {fieldErrors.nombre ? (
                  <FormFeedback>{fieldErrors.nombre}</FormFeedback>
                ) : null}
              </FormGroup>

              <FormGroup>
                <FieldLabel for="participant-codigo">Código</FieldLabel>
                <Input
                  id="participant-codigo"
                  name="codigo"
                  type="text"
                  placeholder="Código de estudiante"
                  value={formValues.codigo}
                  invalid={Boolean(fieldErrors.codigo)}
                  onChange={handleFieldChange('codigo')}
                />
                {fieldErrors.codigo ? (
                  <FormFeedback>{fieldErrors.codigo}</FormFeedback>
                ) : null}
              </FormGroup>

              <FormGroup>
                <FieldLabel for="participant-correo">
                  Correo institucional
                </FieldLabel>
                <Input
                  id="participant-correo"
                  name="correo"
                  type="email"
                  placeholder="12345678@continental.edu.pe"
                  value={formValues.correo}
                  invalid={Boolean(fieldErrors.correo)}
                  onChange={handleFieldChange('correo')}
                />
                {fieldErrors.correo ? (
                  <FormFeedback>{fieldErrors.correo}</FormFeedback>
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
                    <span>Guardando...</span>
                  </>
                ) : (
                  'Guardar participante'
                )}
              </SubmitButton>
            </Form>
          </SideFormBody>
        </SideFormCard>
      </ContentGrid>
    </section>
  );
}

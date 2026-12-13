import { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Col,
  Form,
  FormFeedback,
  FormGroup,
  Input,
  Label,
  Row,
  Spinner,
} from 'reactstrap';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loading } from '../components/Loading';
import { extractErrorMessage } from '../services/api';
import { eventosService } from '../services/eventosService';

const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 1.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 1.5rem;
`;

const FormCard = styled(Card)`
  max-width: 860px;
`;

const StyledCardBody = styled(CardBody)`
  padding: 2rem;

  @media (max-width: 576px) {
    padding: 1.25rem;
  }
`;

const FieldLabel = styled(Label)`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textPrimary};
  margin-bottom: 0.45rem;
`;

const ActionsRow = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.85rem;
  margin-top: 1.5rem;
  flex-wrap: wrap;
`;

const HORA_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

const INITIAL_VALUES = {
  nombre: '',
  tipo: 'CONFERENCIA',
  cupos: '',
  fecha: '',
  hora: '',
  lugar: '',
  descripcion: '',
};

export function EventFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoadingEvent, setIsLoadingEvent] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) {
      setValues(INITIAL_VALUES);
      setIsLoadingEvent(false);
      setLoadError('');
      return;
    }

    let active = true;

    const loadEvent = async () => {
      setIsLoadingEvent(true);
      setLoadError('');
      try {
        const event = await eventosService.getById(id);
        if (active) {
          setValues({
            nombre: event.nombre || '',
            tipo: event.tipo || 'CONFERENCIA',
            cupos: event.cupos !== undefined ? String(event.cupos) : '',
            fecha: event.fecha ? String(event.fecha).slice(0, 10) : '',
            hora: event.hora || '',
            lugar: event.lugar || '',
            descripcion: event.descripcion || '',
          });
        }
      } catch (err) {
        if (active) {
          setLoadError(
            extractErrorMessage(err, 'No se pudo cargar la información del evento.')
          );
        }
      } finally {
        if (active) {
          setIsLoadingEvent(false);
        }
      }
    };

    loadEvent();

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setValues((prev) => ({ ...prev, [field]: val }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = () => {
    const errors = {};
    const nombre = values.nombre.trim();
    const lugar = values.lugar.trim();
    const hora = values.hora.trim();
    const cuposNum = Number(values.cupos);

    if (!nombre) {
      errors.nombre = 'El nombre es obligatorio';
    } else if (nombre.length > 120) {
      errors.nombre = 'El nombre no puede superar los 120 caracteres';
    }

    if (!['CONFERENCIA', 'TALLER', 'SEMINARIO'].includes(values.tipo)) {
      errors.tipo = 'Selecciona un tipo de evento válido';
    }

    if (
      values.cupos === '' ||
      !Number.isInteger(cuposNum) ||
      cuposNum < 1
    ) {
      errors.cupos = 'Los cupos deben ser un número entero mayor o igual a 1';
    }

    if (!values.fecha) {
      errors.fecha = 'La fecha es obligatoria';
    } else if (Number.isNaN(new Date(values.fecha).getTime())) {
      errors.fecha = 'Ingresa una fecha válida';
    }

    if (!hora) {
      errors.hora = 'La hora es obligatoria';
    } else if (!HORA_REGEX.test(hora)) {
      errors.hora = 'La hora debe tener el formato HH:mm (ej. 14:30)';
    }

    if (!lugar) {
      errors.lugar = 'El lugar es obligatorio';
    } else if (lugar.length > 120) {
      errors.lugar = 'El lugar no puede superar los 120 caracteres';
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

    const payload = {
      nombre: values.nombre.trim(),
      tipo: values.tipo,
      cupos: Number(values.cupos),
      fecha: `${values.fecha}T00:00:00.000Z`,
      hora: values.hora.trim(),
      lugar: values.lugar.trim(),
      ...(values.descripcion.trim()
        ? { descripcion: values.descripcion.trim() }
        : { descripcion: null }),
    };

    setIsSubmitting(true);
    try {
      if (isEdit) {
        await eventosService.update(id, payload);
      } else {
        await eventosService.create(payload);
      }
      navigate('/admin/eventos', {
        replace: true,
        state: {
          successMessage: isEdit
            ? 'Evento actualizado correctamente.'
            : 'Evento registrado correctamente.',
        },
      });
    } catch (err) {
      setServerError(
        extractErrorMessage(err, 'No se pudo guardar el evento.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingEvent) {
    return <Loading message="Cargando datos del evento..." />;
  }

  if (loadError) {
    return (
      <section>
        <ErrorAlert message={loadError} />
        <Button outline tag={Link} to="/admin/eventos">
          Volver a eventos
        </Button>
      </section>
    );
  }

  return (
    <section>
      <PageTitle>{isEdit ? 'Actualizar evento' : 'Registrar evento'}</PageTitle>

      <FormCard>
        <StyledCardBody>
          <ErrorAlert
            message={serverError}
            onDismiss={() => setServerError('')}
          />

          <Form onSubmit={handleSubmit} noValidate>
            <FormGroup>
              <FieldLabel for="event-nombre">Nombre</FieldLabel>
              <Input
                id="event-nombre"
                name="nombre"
                type="text"
                placeholder="Nombre del evento"
                value={values.nombre}
                invalid={Boolean(fieldErrors.nombre)}
                onChange={handleChange('nombre')}
              />
              {fieldErrors.nombre ? (
                <FormFeedback>{fieldErrors.nombre}</FormFeedback>
              ) : null}
            </FormGroup>

            <Row>
              <Col md={6}>
                <FormGroup>
                  <FieldLabel for="event-tipo">Tipo</FieldLabel>
                  <Input
                    id="event-tipo"
                    name="tipo"
                    type="select"
                    value={values.tipo}
                    invalid={Boolean(fieldErrors.tipo)}
                    onChange={handleChange('tipo')}
                  >
                    <option value="CONFERENCIA">Conferencia</option>
                    <option value="TALLER">Taller</option>
                    <option value="SEMINARIO">Seminario</option>
                  </Input>
                  {fieldErrors.tipo ? (
                    <FormFeedback>{fieldErrors.tipo}</FormFeedback>
                  ) : null}
                </FormGroup>
              </Col>

              <Col md={6}>
                <FormGroup>
                  <FieldLabel for="event-cupos">Cupos</FieldLabel>
                  <Input
                    id="event-cupos"
                    name="cupos"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Número de cupos"
                    value={values.cupos}
                    invalid={Boolean(fieldErrors.cupos)}
                    onChange={handleChange('cupos')}
                  />
                  {fieldErrors.cupos ? (
                    <FormFeedback>{fieldErrors.cupos}</FormFeedback>
                  ) : null}
                </FormGroup>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <FormGroup>
                  <FieldLabel for="event-fecha">Fecha</FieldLabel>
                  <Input
                    id="event-fecha"
                    name="fecha"
                    type="date"
                    value={values.fecha}
                    invalid={Boolean(fieldErrors.fecha)}
                    onChange={handleChange('fecha')}
                  />
                  {fieldErrors.fecha ? (
                    <FormFeedback>{fieldErrors.fecha}</FormFeedback>
                  ) : null}
                </FormGroup>
              </Col>

              <Col md={6}>
                <FormGroup>
                  <FieldLabel for="event-hora">Hora</FieldLabel>
                  <Input
                    id="event-hora"
                    name="hora"
                    type="text"
                    placeholder="hh:mm"
                    value={values.hora}
                    invalid={Boolean(fieldErrors.hora)}
                    onChange={handleChange('hora')}
                  />
                  {fieldErrors.hora ? (
                    <FormFeedback>{fieldErrors.hora}</FormFeedback>
                  ) : null}
                </FormGroup>
              </Col>
            </Row>

            <FormGroup>
              <FieldLabel for="event-lugar">Lugar</FieldLabel>
              <Input
                id="event-lugar"
                name="lugar"
                type="text"
                placeholder="Auditorio o aula"
                value={values.lugar}
                invalid={Boolean(fieldErrors.lugar)}
                onChange={handleChange('lugar')}
              />
              {fieldErrors.lugar ? (
                <FormFeedback>{fieldErrors.lugar}</FormFeedback>
              ) : null}
            </FormGroup>

            <FormGroup>
              <FieldLabel for="event-descripcion">Descripción</FieldLabel>
              <Input
                id="event-descripcion"
                name="descripcion"
                type="textarea"
                rows="4"
                placeholder="Descripción del evento"
                value={values.descripcion}
                onChange={handleChange('descripcion')}
              />
            </FormGroup>

            <ActionsRow>
              <Button outline tag={Link} to="/admin/eventos">
                Cancelar
              </Button>
              <Button color="primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Spinner size="sm" aria-hidden="true" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  'Guardar evento'
                )}
              </Button>
            </ActionsRow>
          </Form>
        </StyledCardBody>
      </FormCard>
    </section>
  );
}

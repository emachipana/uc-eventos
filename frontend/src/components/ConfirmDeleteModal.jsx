import {
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Spinner,
} from 'reactstrap';

export function ConfirmDeleteModal({
  isOpen,
  eventName,
  isDeleting,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal isOpen={isOpen} toggle={() => !isDeleting && onCancel()} centered>
      <ModalHeader toggle={() => !isDeleting && onCancel()}>
        Confirmar eliminación
      </ModalHeader>
      <ModalBody>
        ¿Estás seguro de que deseas eliminar el evento{' '}
        <strong>{eventName}</strong>? Esta acción no se puede deshacer.
      </ModalBody>
      <ModalFooter>
        <Button outline type="button" disabled={isDeleting} onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          color="danger"
          type="button"
          disabled={isDeleting}
          onClick={onConfirm}
        >
          {isDeleting ? (
            <>
              <Spinner size="sm" aria-hidden="true" />
              <span>Eliminando...</span>
            </>
          ) : (
            'Confirmar eliminación'
          )}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

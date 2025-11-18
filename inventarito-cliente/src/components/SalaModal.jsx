// Contenido para: inventarito-cliente/src/components/SalaModal.jsx

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';

function SalaModal({ show, handleClose, handleSubmit, salaEditar }) {
  
  const [nombreSala, setNombreSala] = useState('');
  const [error, setError] = useState('');

  // Se ejecuta cuando el modal se abre o 'salaEditar' cambia
  useEffect(() => {
    if (salaEditar) {
      setNombreSala(salaEditar.nombre_sala); // Modo Editar: Llenar campo
    } else {
      setNombreSala(''); // Modo Crear: Campo vacío
    }
    setError('');
  }, [salaEditar, show]);

  // Manejador para el botón "Guardar"
  const onFormSubmit = (e) => {
    e.preventDefault();
    if (nombreSala.trim() === '') {
      setError('El nombre de la sala no puede estar vacío.');
      return;
    }
    // Llama a la función 'handleSubmit' de la página principal
    handleSubmit({ nombre_sala: nombreSala });
  };

  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>
          {salaEditar ? 'Editar Sala' : 'Agregar Nueva Sala'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={onFormSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Form.Group>
            <Form.Label>Nombre de la Sala / Taller (*)</Form.Label>
            <Form.Control
              type="text"
              name="nombre_sala"
              value={nombreSala}
              onChange={(e) => setNombreSala(e.target.value)}
              required
            />
          </Form.Group>

        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            {salaEditar ? 'Actualizar' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default SalaModal;
// Contenido para: inventarito-cliente/src/components/InventarioModal.jsx

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';

function InventarioModal({ show, handleClose, handleSubmit, inventarioEditar }) {
  
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');

  // Se ejecuta cuando el modal se abre
  useEffect(() => {
    if (inventarioEditar) {
      setNombre(inventarioEditar.nombre); // Modo Editar: Llenar campo
    } else {
      setNombre(''); // Modo Crear: Campo vacío
    }
    setError('');
  }, [inventarioEditar, show]);

  // Manejador para el botón "Guardar"
  const onFormSubmit = (e) => {
    e.preventDefault();
    if (nombre.trim() === '') {
      setError('El nombre del inventario no puede estar vacío.');
      return;
    }
    // Llama a la función 'handleSubmit' de la página principal
    handleSubmit({ nombre: nombre });
  };

  return (
    <Modal show={show} onHide={handleClose}>
      <Modal.Header closeButton>
        <Modal.Title>
          {inventarioEditar ? 'Editar Inventario' : 'Agregar Nuevo Inventario'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={onFormSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Form.Group>
            <Form.Label>Nombre del Inventario (Bodega) (*)</Form.Label>
            <Form.Control
              type="text"
              name="nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Pañol Eléctrico"
              required
            />
          </Form.Group>

        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            {inventarioEditar ? 'Actualizar' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default InventarioModal;
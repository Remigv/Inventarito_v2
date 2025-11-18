// Contenido para: inventarito-cliente/src/components/AdministrativoModal.jsx

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Alert } from 'react-bootstrap';

const initialState = {
  rut: '',
  nombre: '',
  apellido: '',
  area: '',
};

function AdministrativoModal({ show, handleClose, handleSubmit, adminEditar }) {
  
  const [admin, setAdmin] = useState(initialState);
  const [error, setError] = useState('');

  // Se ejecuta cuando el modal se abre
  useEffect(() => {
    if (adminEditar) {
      setAdmin(adminEditar); // Modo Editar: Llenar formulario
    } else {
      setAdmin(initialState); // Modo Crear: Resetear
    }
    setError('');
  }, [adminEditar, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAdmin({
      ...admin,
      [name]: value
    });
  };

  const onFormSubmit = (e) => {
    e.preventDefault();
    if (admin.rut.trim() === '' || admin.nombre.trim() === '' || admin.area.trim() === '') {
      setError('RUT, Nombre y Área son obligatorios.');
      return;
    }
    handleSubmit(admin);
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {adminEditar ? 'Editar Administrativo' : 'Agregar Nuevo Administrativo'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={onFormSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>RUT (*)</Form.Label>
                <Form.Control type="text" name="rut" value={admin.rut} onChange={handleChange} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Área (*)</Form.Label>
                <Form.Control type="text" name="area" value={admin.area} onChange={handleChange} required />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Nombre (*)</Form.Label>
                <Form.Control type="text" name="nombre" value={admin.nombre} onChange={handleChange} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Apellido (*)</Form.Label>
                <Form.Control type="text" name="apellido" value={admin.apellido} onChange={handleChange} required />
              </Form.Group>
            </Col>
          </Row>

        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            {adminEditar ? 'Actualizar' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default AdministrativoModal;
// Contenido para: inventarito-cliente/src/components/AlumnoModal.jsx

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Alert } from 'react-bootstrap';

const initialState = {
  rut: '',
  nombre: '',
  apellido: '',
  carrera: '',
};

function AlumnoModal({ show, handleClose, handleSubmit, alumnoEditar }) {
  
  const [alumno, setAlumno] = useState(initialState);
  const [error, setError] = useState('');

  // Se ejecuta cuando el modal se abre
  useEffect(() => {
    if (alumnoEditar) {
      setAlumno(alumnoEditar); // Modo Editar: Llenar formulario
    } else {
      setAlumno(initialState); // Modo Crear: Resetear
    }
    setError('');
  }, [alumnoEditar, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAlumno({
      ...alumno,
      [name]: value
    });
  };

  const onFormSubmit = (e) => {
    e.preventDefault();
    if (alumno.rut.trim() === '' || alumno.nombre.trim() === '' || alumno.carrera.trim() === '') {
      setError('RUT, Nombre y Carrera son obligatorios.');
      return;
    }
    handleSubmit(alumno);
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {alumnoEditar ? 'Editar Alumno' : 'Agregar Nuevo Alumno'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={onFormSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>RUT (*)</Form.Label>
                <Form.Control type="text" name="rut" value={alumno.rut} onChange={handleChange} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Carrera (*)</Form.Label>
                <Form.Control type="text" name="carrera" value={alumno.carrera} onChange={handleChange} required />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Nombre (*)</Form.Label>
                <Form.Control type="text" name="nombre" value={alumno.nombre} onChange={handleChange} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Apellido (*)</Form.Label>
                <Form.Control type="text" name="apellido" value={alumno.apellido} onChange={handleChange} required />
              </Form.Group>
            </Col>
          </Row>

        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            {alumnoEditar ? 'Actualizar' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default AlumnoModal;
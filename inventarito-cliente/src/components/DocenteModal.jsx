// Contenido para: inventarito-cliente/src/components/DocenteModal.jsx

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Alert } from 'react-bootstrap';

const initialState = {
  rut: '',
  nombre: '',
  apellido: '',
  departamento: '',
  email: '',
  contrasena: '' // La contraseña solo se maneja al guardar
};

function DocenteModal({ show, handleClose, handleSubmit, docenteEditar }) {
  
  const [docente, setDocente] = useState(initialState);
  const [error, setError] = useState('');

  // Se ejecuta cuando el modal se abre
  useEffect(() => {
    if (docenteEditar) {
      // Modo Editar: Llenamos el formulario
      setDocente({
        ...docenteEditar,
        contrasena: '' // Dejamos la contraseña vacía por seguridad
      });
    } else {
      // Modo Crear: Reseteamos el formulario
      setDocente(initialState);
    }
    setError('');
  }, [docenteEditar, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDocente({
      ...docente,
      [name]: value
    });
  };

  const onFormSubmit = (e) => {
    e.preventDefault();
    
    // Si es Modo Crear, la contraseña es obligatoria
    if (!docenteEditar && docente.contrasena.trim() === '') {
      setError('La contraseña es obligatoria al crear un nuevo docente.');
      return;
    }
    
    // Si es Modo Editar y la contraseña está vacía, la eliminamos
    // para que el backend sepa que no debe actualizarla.
    const dataToSend = { ...docente };
    if (docenteEditar && dataToSend.contrasena.trim() === '') {
      delete dataToSend.contrasena;
    }

    handleSubmit(dataToSend); // Llama a la función de la página principal
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {docenteEditar ? 'Editar Docente' : 'Agregar Nuevo Docente'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={onFormSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>RUT (*)</Form.Label>
                <Form.Control type="text" name="rut" value={docente.rut} onChange={handleChange} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Departamento (*)</Form.Label>
                <Form.Control type="text" name="departamento" value={docente.departamento} onChange={handleChange} required />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Nombre (*)</Form.Label>
                <Form.Control type="text" name="nombre" value={docente.nombre} onChange={handleChange} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Apellido (*)</Form.Label>
                <Form.Control type="text" name="apellido" value={docente.apellido} onChange={handleChange} required />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Email (*)</Form.Label>
                <Form.Control type="email" name="email" value={docente.email} onChange={handleChange} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Contraseña</Form.Label>
                <Form.Control 
                  type="password" 
                  name="contrasena" 
                  value={docente.contrasena} 
                  onChange={handleChange}
                  placeholder={docenteEditar ? 'Dejar en blanco para no cambiar' : 'Contraseña obligatoria'}
                />
                <Form.Text className="text-muted">
                  {docenteEditar ? 'Dejar en blanco para no cambiar la contraseña.' : 'Contraseña obligatoria para nuevos docentes.'}
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>

        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            {docenteEditar ? 'Actualizar' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default DocenteModal;
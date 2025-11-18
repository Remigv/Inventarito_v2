// Contenido para: inventarito-cliente/src/components/UserModal.jsx

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext'; // Para saber quién está logueado

// Objeto de estado inicial
const initialState = {
  nombre: '',
  apellido: '',
  email: '',
  cargo: 'operador', // Por defecto creamos 'operador'
  contrasena: '',
  inventario_id: '' // El ID del inventario (para operadores)
};

// 'listaInventarios' es la lista de [Pañol, Lab TI] que le pasaremos
function UserModal({ show, handleClose, handleSubmit, userEditar, listaInventarios }) {
  
  const { user: adminLogueado } = useAuth(); // Es el Admin que está usando el form
  const [user, setUser] = useState(initialState);
  const [error, setError] = useState('');

  // Se ejecuta cuando el modal se abre
  useEffect(() => {
    if (userEditar) {
      // Modo Editar: Llenamos el formulario
      setUser({
        ...userEditar,
        contrasena: '', // Dejamos la contraseña vacía por seguridad
        // Aseguramos que inventario_id no sea 'null' para el dropdown
        inventario_id: userEditar.inventario_id || '' 
      });
    } else {
      // Modo Crear: Reseteamos el formulario
      setUser(initialState);
    }
    setError('');
  }, [userEditar, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser({
      ...user,
      [name]: value
    });
  };

  const onFormSubmit = (e) => {
    e.preventDefault();
    
    // Si es Modo Crear, la contraseña es obligatoria
    if (!userEditar && user.contrasena.trim() === '') {
      setError('La contraseña es obligatoria al crear un nuevo usuario.');
      return;
    }
    // Si es Operador, el inventario es obligatorio
    if (user.cargo === 'operador' && !user.inventario_id) {
      setError('Un "Operador" debe tener un inventario asignado.');
      return;
    }

    // Preparamos los datos para enviar
    const dataToSend = { ...user };
    
    // Si es Modo Editar y la contraseña está vacía, la eliminamos
    if (userEditar && dataToSend.contrasena.trim() === '') {
      delete dataToSend.contrasena;
    }
    // Si es Admin, el inventario_id no aplica (enviar null)
    if (dataToSend.cargo === 'admin') {
      dataToSend.inventario_id = null;
    }

    handleSubmit(dataToSend); // Llama a la función de la página principal
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {userEditar ? 'Editar Cuenta' : 'Agregar Nueva Cuenta'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={onFormSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Nombre (*)</Form.Label>
                <Form.Control type="text" name="nombre" value={user.nombre} onChange={handleChange} required />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Apellido (*)</Form.Label>
                <Form.Control type="text" name="apellido" value={user.apellido} onChange={handleChange} required />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Email (Usuario de login) (*)</Form.Label>
                <Form.Control type="email" name="email" value={user.email} onChange={handleChange} required />
              </Form.Group>
            </Col>
             <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Contraseña</Form.Label>
                <Form.Control 
                  type="password" 
                  name="contrasena" 
                  value={user.contrasena} 
                  onChange={handleChange}
                  placeholder={userEditar ? 'Dejar en blanco para no cambiar' : 'Contraseña obligatoria'}
                />
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Cargo / Rol (*)</Form.Label>
                <Form.Select name="cargo" value={user.cargo} onChange={handleChange}>
                  <option value="operador">Operador</option>
                  <option value="admin">Admin</option>
                </Form.Select>
              </Form.Group>
            </Col>
            {/* --- Lógica Condicional --- */}
            {/* Mostramos el dropdown de inventario SOLO si el cargo es "operador" */}
            {user.cargo === 'operador' && (
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Inventario Asignado (*)</Form.Label>
                  <Form.Select 
                    name="inventario_id" 
                    value={user.inventario_id || ''} 
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccione un inventario...</option>
                    {listaInventarios.map(inv => (
                      <option key={inv.id} value={inv.id}>{inv.nombre}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            )}
          </Row>

        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={userEditar?.id === adminLogueado.id}>
            {userEditar ? 'Actualizar' : 'Guardar'}
          </Button>
          {userEditar?.id === adminLogueado.id && (
            <small className="text-danger">No puedes editar tu propia cuenta.</small>
          )}
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default UserModal;
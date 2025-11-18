import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col, Alert } from 'react-bootstrap';

// =======================================================
// --- ¡LA CORRECCIÓN ESTÁ AQUÍ! ---
// 'initialState' se saca FUERA de la función del componente.
// Ahora es una constante que no se vuelve a crear.
// =======================================================
const initialState = {
  nombre: '',
  descripcion: '',
  tipo_item: 'Consumible',
  cantidad_total: 0,
  factura: '',
  carrera: ''
};

function ItemModal({ show, handleClose, handleSubmit, itemEditar }) {
  
  const [item, setItem] = useState(initialState);
  const [error, setError] = useState('');

  // Este 'useEffect' se dispara CADA VEZ que el 'itemEditar' cambia
  useEffect(() => {
    if (itemEditar) {
      // Modo Editar: Llenamos el formulario con los datos del item
      setItem(itemEditar);
    } else {
      // Modo Crear: Reseteamos el formulario
      setItem(initialState);
    }
    // Reseteamos cualquier error
    setError('');
  }, [itemEditar, show]); // Depende de 'itemEditar' y 'show'

  // Manejador para cualquier cambio en los inputs del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setItem({
      ...item,
      [name]: value
    });
  };

  // Manejador para el botón "Guardar"
  const onFormSubmit = (e) => {
    e.preventDefault();
    if (item.cantidad_total < 0) {
      setError('La cantidad total no puede ser negativa.');
      return;
    }
    setError('');
    // Llama a la función 'handleSubmit' que le pasamos desde la página principal
    // (Esta función ahora está envuelta en useCallback en la página padre)
    handleSubmit(item); 
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {itemEditar ? 'Editar Item' : 'Agregar Nuevo Item'}
        </Modal.Title>
      </Modal.Header>
      
      <Form onSubmit={onFormSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <Row>
            <Col md={8}>
              <Form.Group className="mb-3">
                <Form.Label>Nombre del Item (*)</Form.Label>
                <Form.Control
                  type="text"
                  name="nombre"
                  value={item.nombre}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Tipo de Item (*)</Form.Label>
                <Form.Select
                  name="tipo_item"
                  value={item.tipo_item}
                  onChange={handleChange}
                >
                  <option value="Consumible">Consumible</option>
                  <option value="Retornable">Retornable</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={4}>
              <Form.Group className="mb-3">
                <Form.Label>Stock Total (*)</Form.Label>
                <Form.Control
                  type="number"
                  name="cantidad_total"
                  value={item.cantidad_total}
                  onChange={handleChange}
                  required
                  min="0"
                />
              </Form.Group>
            </Col>
            <Col md={8}>
               <Form.Group className="mb-3">
                <Form.Label>N° de Factura (Opcional)</Form.Label>
                <Form.Control
                  type="text"
                  name="factura"
                  value={item.factura || ''}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label>Descripción (Opcional)</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              name="descripcion"
              value={item.descripcion || ''}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Carrera Asociada (Opcional)</Form.Label>
            <Form.Control
              type="text"
              name="carrera"
              value={item.carrera || ''}
              onChange={handleChange}
            />
          </Form.Group>

        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit">
            {itemEditar ? 'Actualizar' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default ItemModal;
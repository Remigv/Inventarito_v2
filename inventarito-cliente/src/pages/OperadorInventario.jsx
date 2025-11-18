// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/OperadorInventario.jsx

import React, { useState, useEffect, useCallback } from 'react';
// ¡Añadimos Container, Card, Row, Col, Badge!
import { Container, Table, Button, Spinner, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import itemService from '../services/item.service';
import ItemModal from '../components/ItemModal';
import Swal from 'sweetalert2';

function OperadorInventario() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [itemParaEditar, setItemParaEditar] = useState(null);

  // --- Funciones de Lógica (sin cambios) ---
  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await itemService.getItemsMiInventario();
      setItems(response.data);
      setError('');
    } catch (err) {
      const msg = err.response?.data?.message || 'No se pudieron cargar los items.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleOpenModalCrear = () => {
    setItemParaEditar(null);
    setShowModal(true);
  };

  const handleOpenModalEditar = (item) => {
    setItemParaEditar(item);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setItemParaEditar(null);
  };

  const handleGuardarItem = async (itemData) => {
    try {
      if (itemParaEditar) {
        await itemService.updateItem(itemParaEditar.id, itemData);
        Swal.fire('¡Actualizado!', 'El item ha sido actualizado.', 'success');
      } else {
        await itemService.createItem(itemData);
        Swal.fire('¡Creado!', 'El nuevo item ha sido guardado.', 'success');
      }
      fetchItems();
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al guardar el item.';
      Swal.fire('Error', msg, 'error');
    }
  };

  const handleEliminarItem = (item) => {
    Swal.fire({
      title: `¿Estás seguro de eliminar "${item.nombre}"?`,
      text: "¡No podrás revertir esto!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, ¡bórralo!',
      cancelButtonText: 'Cancelar'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await itemService.deleteItem(item.id);
          Swal.fire('¡Eliminado!', 'El item ha sido eliminado.', 'success');
          fetchItems();
        } catch (err) {
          const msg = err.response?.data?.message || 'Error al eliminar.';
          Swal.fire('Error', msg, 'error');
        }
      }
    });
  };

  // --- Render (Vista) ---
  return (
    // ¡NUEVO! Usamos un <Container fluid> para el padding
    <Container fluid className="p-0">
    
      {/* ¡NUEVO! Tarjeta para el Título y Párrafo */}
      <Card className="shadow-sm mb-3">
        <Card.Body>
          <Card.Title as="h2">Gestionar Mi Inventario</Card.Title>
          <Card.Text className="text-muted">
            Aquí puedes ver, crear y editar los items de tu inventario asignado.
          </Card.Text>
        </Card.Body>
      </Card>
      
      {/* ¡NUEVO! Tarjeta de Contenido (Tabla) */}
      <Card className="shadow-sm">
        <Card.Header>
          <Button 
            variant="primary"
            onClick={handleOpenModalCrear}
          >
            + Agregar Nuevo Item
          </Button>
        </Card.Header>
        <Card.Body>
          {loading && <div className="text-center"><Spinner animation="border" /></div>}
          {error && <Alert variant="danger">{error}</Alert>}
          
          {!loading && !error && (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Tipo</th>
                  <th>Stock Total</th>
                  <th>Stock Disponible</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr><td colSpan="5" className="text-center text-muted">No hay items en tu inventario.</td></tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.nombre}</td>
                      <td>
                        {item.tipo_item === 'Retornable' ? (
                          <Badge bg="info" text="dark">Retornable</Badge>
                        ) : (
                          <Badge bg="secondary">Consumible</Badge>
                        )}
                      </td>
                      <td>{item.cantidad_total}</td>
                      <td>{item.cantidad_disponible}</td>
                      <td>
                        <Button 
                          variant="info" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleOpenModalEditar(item)}
                        >
                          Editar
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleEliminarItem(item)}
                        >
                          Eliminar
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* --- EL MODAL (Sin cambios) --- */}
      <ItemModal 
        show={showModal}
        handleClose={handleCloseModal}
        handleSubmit={handleGuardarItem}
        itemEditar={itemParaEditar}
      />
    </Container>
  );
}

export default OperadorInventario;
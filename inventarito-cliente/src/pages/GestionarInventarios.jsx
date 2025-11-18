// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/GestionarInventarios.jsx

import React, { useState, useEffect, useCallback } from 'react';
// ¡Añadimos Container, Card, Row, Col!
import { Container, Table, Button, Spinner, Alert, Card, Row, Col } from 'react-bootstrap';
import inventarioService from '../services/inventario.service';
import InventarioModal from '../components/InventarioModal';
import Swal from 'sweetalert2';

function GestionarInventarios() {
  const [inventarios, setInventarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [inventarioParaEditar, setInventarioParaEditar] = useState(null);

  // --- Funciones de Lógica (sin cambios) ---
  const fetchInventarios = useCallback(async () => {
    setLoading(true);
    try {
      const response = await inventarioService.getInventarios();
      setInventarios(response.data);
      setError('');
    } catch (err) {
      setError('No se pudieron cargar los inventarios.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInventarios();
  }, [fetchInventarios]);

  const handleOpenModalCrear = () => {
    setInventarioParaEditar(null);
    setShowModal(true);
  };
  const handleOpenModalEditar = (inventario) => {
    setInventarioParaEditar(inventario);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setInventarioParaEditar(null);
  };

  const handleGuardarInventario = async (inventarioData) => {
    try {
      if (inventarioParaEditar) {
        await inventarioService.updateInventario(inventarioParaEditar.id, inventarioData);
        Swal.fire('¡Actualizado!', 'El inventario ha sido actualizado.', 'success');
      } else {
        await inventarioService.createInventario(inventarioData);
        Swal.fire('¡Creado!', 'El nuevo inventario ha sido guardado.', 'success');
      }
      fetchInventarios();
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al guardar el inventario.';
      Swal.fire('Error', msg, 'error');
    }
  };

  const handleEliminarInventario = (inventario) => {
    Swal.fire({
      title: `¿Estás seguro de eliminar "${inventario.nombre}"?`,
      text: "¡No podrás revertir esto! (Asegúrate de que no tenga items o usuarios asignados)",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, ¡bórralo!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await inventarioService.deleteInventario(inventario.id);
          Swal.fire('¡Eliminado!', 'El inventario ha sido eliminado.', 'success');
          fetchInventarios();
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
          <Card.Title as="h2">Gestionar Inventarios (Bodegas)</Card.Title>
          <Card.Text className="text-muted">
            Añade, edita o elimina los inventarios/pañoles del sistema (tabla `tb_inventarios`).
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
            + Agregar Nuevo Inventario
          </Button>
        </Card.Header>
        <Card.Body>
          {loading && <div className="text-center"><Spinner animation="border" /></div>}
          {error && <Alert variant="danger">{error}</Alert>}
          
          {!loading && !error && (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre del Inventario</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {inventarios.length === 0 ? (
                  <tr><td colSpan="3" className="text-center text-muted">No hay inventarios creados.</td></tr>
                ) : (
                  inventarios.map((inv) => (
                    <tr key={inv.id}>
                      <td>{inv.id}</td>
                      <td>{inv.nombre}</td>
                      <td>
                        <Button 
                          variant="info" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleOpenModalEditar(inv)}
                        >
                          Editar
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleEliminarInventario(inv)}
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
      <InventarioModal 
        show={showModal}
        handleClose={handleCloseModal}
        handleSubmit={handleGuardarInventario}
        inventarioEditar={inventarioParaEditar}
      />
    </Container>
  );
}

export default GestionarInventarios;
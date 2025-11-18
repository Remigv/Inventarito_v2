// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/OperadorSalas.jsx

import React, { useState, useEffect, useCallback } from 'react';
// ¡Añadimos Container, Card, Row, Col!
import { Container, Table, Button, Spinner, Alert, Card, Row, Col } from 'react-bootstrap';
import salaService from '../services/sala.service'; 
import SalaModal from '../components/SalaModal';
import Swal from 'sweetalert2';

function OperadorSalas() {
  const [salas, setSalas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [salaParaEditar, setSalaParaEditar] = useState(null);

  // --- Funciones de Lógica (sin cambios) ---
  const fetchSalas = useCallback(async () => {
    setLoading(true);
    try {
      const response = await salaService.getSalas();
      setSalas(response.data);
      setError('');
    } catch (err) {
      setError('No se pudieron cargar las salas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSalas();
  }, [fetchSalas]);

  const handleOpenModalCrear = () => {
    setSalaParaEditar(null);
    setShowModal(true);
  };
  const handleOpenModalEditar = (sala) => {
    setSalaParaEditar(sala);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setSalaParaEditar(null);
  };

  const handleGuardarSala = async (salaData) => {
    try {
      if (salaParaEditar) {
        await salaService.updateSala(salaParaEditar.id, salaData);
        Swal.fire('¡Actualizada!', 'La sala ha sido actualizada.', 'success');
      } else {
        await salaService.createSala(salaData);
        Swal.fire('¡Creada!', 'La nueva sala ha sido guardada.', 'success');
      }
      fetchSalas(); 
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al guardar la sala.';
      Swal.fire('Error', msg, 'error');
    }
  };

  const handleEliminarSala = (sala) => {
    Swal.fire({
      title: `¿Estás seguro de eliminar "${sala.nombre_sala}"?`,
      text: "¡No podrás revertir esto!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, ¡bórrala!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await salaService.deleteSala(sala.id);
          Swal.fire('¡Eliminada!', 'La sala ha sido eliminada.', 'success');
          fetchSalas();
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
          <Card.Title as="h2">Gestionar Salas y Talleres</Card.Title>
          <Card.Text className="text-muted">
            Añade, edita o elimina las salas disponibles para las solicitudes.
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
            + Agregar Nueva Sala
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
                  <th>Nombre de la Sala / Taller</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {salas.length === 0 ? (
                  <tr><td colSpan="3" className="text-center text-muted">No hay salas creadas.</td></tr>
                ) : (
                  salas.map((sala) => (
                    <tr key={sala.id}>
                      <td>{sala.id}</td>
                      <td>{sala.nombre_sala}</td>
                      <td>
                        <Button 
                          variant="info" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleOpenModalEditar(sala)}
                        >
                          Editar
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleEliminarSala(sala)}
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
      <SalaModal 
        show={showModal}
        handleClose={handleCloseModal}
        handleSubmit={handleGuardarSala}
        salaEditar={salaParaEditar}
      />
    </Container>
  );
}

export default OperadorSalas;
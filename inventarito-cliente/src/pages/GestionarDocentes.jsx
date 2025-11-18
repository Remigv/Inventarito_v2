// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/GestionarDocentes.jsx

import React, { useState, useEffect, useCallback } from 'react';
// ¡Añadimos Container, Card, Row, Col!
import { Container, Table, Button, Spinner, Alert, Card, Row, Col } from 'react-bootstrap';
import docenteService from '../services/docente.service';
import DocenteModal from '../components/DocenteModal';
import Swal from 'sweetalert2';

function GestionarDocentes() {
  const [docentes, setDocentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [docenteParaEditar, setDocenteParaEditar] = useState(null);

  // --- Funciones de Lógica (sin cambios) ---
  const fetchDocentes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await docenteService.getDocentes();
      setDocentes(response.data);
      setError('');
    } catch (err) {
      setError('No se pudieron cargar los docentes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocentes();
  }, [fetchDocentes]);

  const handleOpenModalCrear = () => {
    setDocenteParaEditar(null);
    setShowModal(true);
  };
  const handleOpenModalEditar = (docente) => {
    setDocenteParaEditar(docente);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setDocenteParaEditar(null);
  };

  const handleGuardarDocente = async (docenteData) => {
    try {
      if (docenteParaEditar) {
        await docenteService.updateDocente(docenteParaEditar.id, docenteData);
        Swal.fire('¡Actualizado!', 'El docente ha sido actualizado.', 'success');
      } else {
        await docenteService.createDocente(docenteData);
        Swal.fire('¡Creado!', 'El nuevo docente ha sido guardado.', 'success');
      }
      fetchDocentes();
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al guardar el docente.';
      Swal.fire('Error', msg, 'error');
    }
  };

  const handleEliminarDocente = (docente) => {
    Swal.fire({
      title: `¿Estás seguro de eliminar a ${docente.nombre} ${docente.apellido}?`,
      text: "¡No podrás revertir esto!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, ¡bórralo!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await docenteService.deleteDocente(docente.id);
          Swal.fire('¡Eliminado!', 'El docente ha sido eliminado.', 'success');
          fetchDocentes();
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
          <Card.Title as="h2">Gestionar Docentes</Card.Title>
          <Card.Text className="text-muted">
            Añade, edita o elimina las cuentas de los docentes.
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
            + Agregar Nuevo Docente
          </Button>
        </Card.Header>
        <Card.Body>
          {loading && <div className="text-center"><Spinner animation="border" /></div>}
          {error && <Alert variant="danger">{error}</Alert>}
          
          {!loading && !error && (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>RUT</th>
                  <th>Nombre Completo</th>
                  <th>Email</th>
                  <th>Departamento</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {docentes.length === 0 ? (
                  <tr><td colSpan="5" className="text-center text-muted">No hay docentes creados.</td></tr>
                ) : (
                  docentes.map((docente) => (
                    <tr key={docente.id}>
                      <td>{docente.rut}</td>
                      <td>{docente.nombre} {docente.apellido}</td>
                      <td>{docente.email}</td>
                      <td>{docente.departamento}</td>
                      <td>
                        <Button 
                          variant="info" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleOpenModalEditar(docente)}
                        >
                          Editar
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleEliminarDocente(docente)}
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
      <DocenteModal 
        show={showModal}
        handleClose={handleCloseModal}
        handleSubmit={handleGuardarDocente}
        docenteEditar={docenteParaEditar}
      />
    </Container>
  );
}

export default GestionarDocentes;
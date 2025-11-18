// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/MisSolicitudesPage.jsx

import React, { useState, useEffect, useCallback } from 'react';
// ¡Añadimos Container, Card, Row, Col!
import { Container, Table, Button, Spinner, Alert, Modal, Badge, Card, Row, Col } from 'react-bootstrap';
import solicitudService from '../services/solicitud.service';
import { format } from 'date-fns';

// --- (Función getEstadoBadge - SIN CAMBIOS) ---
const getEstadoBadge = (estado) => {
  switch (estado) {
    case 'Pendiente': return 'warning';
    case 'Completado': return 'success';
    case 'Rechazado': return 'danger';
    case 'Entregada': return 'primary'; // Para items en préstamo
    case 'Devuelto': return 'success';
    default: return 'secondary';
  }
};
// Función para el estado *detalle* (para el modal)
const getEstadoDetalleBadge = (estado) => {
  switch (estado) {
    case 'Pendiente': return 'warning';
    case 'Entregada': return 'primary';
    case 'Devuelto': return 'success';
    case 'Rechazado': return 'danger';
    default: return 'secondary';
  }
};


function MisSolicitudesPage() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // --- (Estados del Modal sin cambios) ---
  const [showModal, setShowModal] = useState(false);
  const [detalles, setDetalles] = useState([]);
  const [loadingModal, setLoadingModal] = useState(false);
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);

  // --- (Funciones de Lógica sin cambios) ---
  const fetchMisSolicitudes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await solicitudService.getSolicitudesPersonales(); 
      setSolicitudes(response.data);
      setError('');
    } catch (err) {
      const msg = err.response?.data?.message || 'No se pudieron cargar tus solicitudes.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMisSolicitudes();
  }, [fetchMisSolicitudes]);

  const handleVerDetalle = async (solicitud) => {
    setSolicitudSeleccionada(solicitud);
    setShowModal(true);
    setLoadingModal(true);
    try {
      const response = await solicitudService.getDetallesSolicitud(solicitud.id);
      setDetalles(response.data);
    } catch (err) {
      setError('Error al cargar detalles: ' + err.response?.data?.message);
    } finally {
      setLoadingModal(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSolicitudSeleccionada(null);
    setDetalles([]);
  };

  // --- Render (Vista) ---
  return (
    // ¡NUEVO! Usamos un <Container fluid> para el padding
    <Container fluid className="p-0">
    
      {/* ¡NUEVO! Tarjeta para el Título y Párrafo */}
      <Card className="shadow-sm mb-3">
        <Card.Body>
          <Card.Title as="h2">Mis Solicitudes</Card.Title>
          <Card.Text className="text-muted">
            Aquí puedes ver el historial y estado de todas tus solicitudes.
          </Card.Text>
        </Card.Body>
      </Card>
      
      {/* ¡NUEVO! Tarjeta de Contenido (Tabla) */}
      <Card className="shadow-sm">
        <Card.Body>
          {loading && <div className="text-center"><Spinner animation="border" /></div>}
          {error && <Alert variant="danger">{error}</Alert>}
          
          {/* --- Tabla Principal de Solicitudes --- */}
          {!loading && !error && (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Inventario</th>
                  <th>Sala</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {solicitudes.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-muted">No has realizado ninguna solicitud.</td>
                  </tr>
                ) : (
                  solicitudes.map((sol) => (
                    <tr key={sol.id}>
                      <td>#{sol.id}</td>
                      <td>{format(new Date(sol.fecha_solicitud), 'dd/MM/yyyy HH:mm')}</td>
                      <td>{sol.inventario.nombre}</td>
                      <td>{sol.sala?.nombre_sala || 'N/A'}</td>
                      <td>
                        {/* Usamos el badge de estado GENERAL */}
                        <Badge bg={getEstadoBadge(sol.estado)}>
                          {sol.estado}
                        </Badge>
                      </td>
                      <td>
                        <Button 
                          variant="info" 
                          size="sm"
                          onClick={() => handleVerDetalle(sol)}
                        >
                          Ver Detalle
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

      {/* ============================================= */}
      {/* === MODAL PARA VER DETALLE (Solo Lectura) === */}
      {/* ============================================= */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Detalle de Solicitud # {solicitudSeleccionada?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {loadingModal && <div className="text-center"><Spinner animation="border" /></div>}
          {!loadingModal && (
            <Table bordered size="sm">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Tipo</th>
                  <th>Cantidad</th>
                  <th>Estado del Item</th>
                </tr>
              </thead>
              <tbody>
                {detalles.map((det) => (
                  <tr key={det.id}>
                    <td>{det.item.nombre}</td>
                    <td>
                      {det.item.tipo_item === 'Retornable' ? (
                        <Badge bg="info" text="dark">Retornable</Badge>
                      ) : (
                        <Badge bg="secondary">Consumible</Badge>
                      )}
                    </td>
                    <td>{det.cantidad_solicitada}</td>
                    <td>
                      {/* Usamos el badge de estado DETALLE */}
                      <Badge bg={getEstadoDetalleBadge(det.estado_detalle)}>
                        {det.estado_detalle}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>
      
    </Container>
  );
}

export default MisSolicitudesPage;
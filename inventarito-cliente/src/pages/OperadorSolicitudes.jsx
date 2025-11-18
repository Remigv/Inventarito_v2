// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/OperadorSolicitudes.jsx

import React, { useState, useEffect, useCallback } from 'react';
// ¡Añadimos Container, Card, Row, Col!
import { Container, Table, Button, Spinner, Alert, Modal, Badge, Card, Row, Col } from 'react-bootstrap';
import { useSearchParams, Link } from 'react-router-dom';
import solicitudService from '../services/solicitud.service';
import { format } from 'date-fns';
import Swal from 'sweetalert2';

// ... (Función getEstadoBadge sin cambios) ...
const getEstadoBadge = (estado) => {
  switch (estado) {
    case 'Pendiente': return 'warning';
    case 'Completado': return 'success';
    case 'Rechazado': return 'danger';
    case 'Entregada': return 'primary';
    case 'Devuelto': return 'success';
    default: return 'secondary';
  }
};

function OperadorSolicitudes() {
  // ... (Toda la lógica de useState, fetchSolicitudes, handle... no cambia) ...
  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const filtroEstado = searchParams.get('estado');
  const [showModal, setShowModal] = useState(false);
  const [detalles, setDetalles] = useState([]);
  const [loadingModal, setLoadingModal] = useState(false);
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);

  const fetchSolicitudes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await solicitudService.getSolicitudesMiInventario(filtroEstado); 
      setSolicitudes(response.data);
      setError('');
    } catch (err) { setError('No se pudieron cargar las solicitudes.'); } 
    finally { setLoading(false); }
  }, [filtroEstado]);
  
  useEffect(() => { fetchSolicitudes(); }, [fetchSolicitudes]);
  
  const fetchDetalles = useCallback(async (solicitudId) => {
    setLoadingModal(true);
    try {
      const response = await solicitudService.getDetallesSolicitud(solicitudId);
      setDetalles(response.data);
    } catch (err) { setError('Error al cargar detalles.'); } 
    finally { setLoadingModal(false); }
  }, []);

  const handleVerDetalle = useCallback((solicitud) => {
    setSolicitudSeleccionada(solicitud);
    setShowModal(true);
    fetchDetalles(solicitud.id);
  }, [fetchDetalles]);

  const handleCloseModal = () => { setShowModal(false); setSolicitudSeleccionada(null); setDetalles([]); };
  
  const handleEntregar = useCallback((id_detalle) => {
    Swal.fire({
      title: '¿Confirmar Entrega?', text: "El item se marcará como 'Entregada'.", icon: 'question',
      showCancelButton: true, confirmButtonText: 'Sí, entregar',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await solicitudService.entregarItem(id_detalle);
          Swal.fire('¡Éxito!', 'Item marcado como Entregada.', 'success');
          if (solicitudSeleccionada) fetchDetalles(solicitudSeleccionada.id); 
          fetchSolicitudes(); 
        } catch (err) { Swal.fire('Error', err.response?.data?.message, 'error'); }
      }
    });
  }, [solicitudSeleccionada, fetchSolicitudes, fetchDetalles]);
  
  const handleDevolver = useCallback((detalle) => {
    const datosDevolucion = {
      id_detalle: detalle.id,
      item_id: detalle.item_id,
      cantidad_solicitada: detalle.cantidad_solicitada
    };
    Swal.fire({
      title: '¿Confirmar Devolución?', text: `Se devolverá ${detalle.cantidad_solicitada}x "${detalle.item.nombre}" al stock.`, icon: 'question',
      showCancelButton: true, confirmButtonColor: '#28a745', confirmButtonText: 'Sí, devolver',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await solicitudService.devolverItem(datosDevolucion);
          Swal.fire('¡Éxito!', 'Item devuelto al inventario.', 'success');
          if (solicitudSeleccionada) fetchDetalles(solicitudSeleccionada.id);
          fetchSolicitudes();
        } catch (err) { Swal.fire('Error', err.response?.data?.message, 'error'); }
      }
    });
  }, [solicitudSeleccionada, fetchSolicitudes, fetchDetalles]);


  // --- Render (Vista) ---
  return (
    // ¡NUEVO! Usamos un <Container fluid> para el padding
    <Container fluid className="p-0"> 
    
      {/* ¡NUEVO! Tarjeta para el Título y Párrafo */}
      <Card className="shadow-sm mb-3">
        <Card.Body>
          <Card.Title as="h2">Gestionar Solicitudes</Card.Title>
          <Card.Text className="text-muted">
            Aprueba, entrega y recibe devoluciones de los items solicitados a tu inventario.
          </Card.Text>
        </Card.Body>
      </Card>
      
      {/* Alerta de Filtro (si existe) */}
      {filtroEstado && (
        <Alert variant="info" className="d-flex justify-content-between align-items-center shadow-sm">
          Mostrando solo solicitudes: <Badge bg="primary">{filtroEstado}</Badge>
          <Link to="/gestionar-solicitudes" className="btn btn-sm btn-light">
            Quitar Filtro
          </Link>
        </Alert>
      )}

      {/* Tarjeta para la Tabla */}
      <Card className="shadow-sm">
        <Card.Body>
          {loading && <div className="text-center"><Spinner animation="border" /></div>}
          {error && <Alert variant="danger">{error}</Alert>}
          
          {!loading && !error && (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Solicitante</th>
                  <th>Tipo</th>
                  <th>Fecha</th>
                  <th>Sala</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {solicitudes.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center text-muted">No hay solicitudes que coincidan con el filtro.</td>
                  </tr>
                ) : (
                  solicitudes.map((sol) => (
                    <tr key={sol.id}>
                      <td>#{sol.id}</td>
                      <td>{sol.solicitante_nombre}</td>
                      <td className="text-capitalize">{sol.tipo_solicitante}</td>
                      <td>{format(new Date(sol.fecha_solicitud), 'dd/MM/yyyy HH:mm')}</td>
                      <td>{sol.nombre_sala}</td>
                      <td><Badge bg={getEstadoBadge(sol.estado)}>{sol.estado}</Badge></td>
                      <td>
                        <Button variant="info" size="sm" onClick={() => handleVerDetalle(sol)}>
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

      {/* === MODAL (Sin cambios) === */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        {/* ... (Todo el código del modal no cambia) ... */}
      </Modal>
    </Container>
  );
}

export default OperadorSolicitudes;
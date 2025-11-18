// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/GestionarAdministrativos.jsx

import React, { useState, useEffect, useCallback } from 'react';
// ¡Añadimos Container, Card, Row, Col!
import { Container, Table, Button, Spinner, Alert, Card, Row, Col } from 'react-bootstrap';
import administrativoService from '../services/administrativo.service';
import AdministrativoModal from '../components/AdministrativoModal';
import Swal from 'sweetalert2';
import { format } from 'date-fns';

function GestionarAdministrativos() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [adminParaEditar, setAdminParaEditar] = useState(null);

  // --- Funciones de Lógica (sin cambios) ---
  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const response = await administrativoService.getAdministrativos();
      setAdmins(response.data);
      setError('');
    } catch (err) {
      setError('No se pudieron cargar los registros administrativos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  const handleOpenModalCrear = () => {
    setAdminParaEditar(null);
    setShowModal(true);
  };
  const handleOpenModalEditar = (admin) => {
    setAdminParaEditar(admin);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setAdminParaEditar(null);
  };

  const handleGuardarAdmin = async (adminData) => {
    try {
      if (adminParaEditar) {
        await administrativoService.updateAdministrativo(adminParaEditar.id, adminData);
        Swal.fire('¡Actualizado!', 'El registro ha sido actualizado.', 'success');
      } else {
        await administrativoService.createAdministrativo(adminData);
        Swal.fire('¡Creado!', 'El nuevo registro ha sido guardado.', 'success');
      }
      fetchAdmins();
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al guardar el registro.';
      Swal.fire('Error', msg, 'error');
    }
  };

  const handleEliminarAdmin = (admin) => {
    Swal.fire({
      title: `¿Estás seguro de eliminar a ${admin.nombre} ${admin.apellido}?`,
      text: "¡No podrás revertir esto!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, ¡bórralo!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await administrativoService.deleteAdministrativo(admin.id);
          Swal.fire('¡Eliminado!', 'El registro ha sido eliminado.', 'success');
          fetchAdmins();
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
          <Card.Title as="h2">Gestionar Administrativos</Card.Title>
          <Card.Text className="text-muted">
            Añade, edita o elimina las cuentas del personal administrativo.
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
            + Agregar Nuevo Administrativo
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
                  <th>Área</th>
                  <th>Fecha Creación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {admins.length === 0 ? (
                  <tr><td colSpan="5" className="text-center text-muted">No hay registros administrativos creados.</td></tr>
                ) : (
                  admins.map((admin) => (
                    <tr key={admin.id}>
                      <td>{admin.rut}</td>
                      <td>{admin.nombre} {admin.apellido}</td>
                      <td>{admin.area}</td>
                      <td>{format(new Date(admin.fecha_creacion), 'dd/MM/yyyy')}</td>
                      <td>
                        <Button 
                          variant="info" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleOpenModalEditar(admin)}
                        >
                          Editar
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleEliminarAdmin(admin)}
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
      <AdministrativoModal 
        show={showModal}
        handleClose={handleCloseModal}
        handleSubmit={handleGuardarAdmin}
        adminEditar={adminParaEditar}
      />
    </Container>
  );
}

export default GestionarAdministrativos;
// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/GestionarAlumnos.jsx

import React, { useState, useEffect, useCallback } from 'react';
// ¡Añadimos Container, Card, Row, Col!
import { Container, Table, Button, Spinner, Alert, Card, Row, Col } from 'react-bootstrap';
import alumnoService from '../services/alumno.service';
import AlumnoModal from '../components/AlumnoModal';
import Swal from 'sweetalert2';
import { format } from 'date-fns';

function GestionarAlumnos() {
  const [alumnos, setAlumnos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [alumnoParaEditar, setAlumnoParaEditar] = useState(null);

  // --- Funciones de Lógica (sin cambios) ---
  const fetchAlumnos = useCallback(async () => {
    setLoading(true);
    try {
      const response = await alumnoService.getAlumnos();
      setAlumnos(response.data);
      setError('');
    } catch (err) {
      setError('No se pudieron cargar los alumnos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlumnos();
  }, [fetchAlumnos]);

  const handleOpenModalCrear = () => {
    setAlumnoParaEditar(null);
    setShowModal(true);
  };
  const handleOpenModalEditar = (alumno) => {
    setAlumnoParaEditar(alumno);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setAlumnoParaEditar(null);
  };

  const handleGuardarAlumno = async (alumnoData) => {
    try {
      if (alumnoParaEditar) {
        await alumnoService.updateAlumno(alumnoParaEditar.id, alumnoData);
        Swal.fire('¡Actualizado!', 'El alumno ha sido actualizado.', 'success');
      } else {
        await alumnoService.createAlumno(alumnoData);
        Swal.fire('¡Creado!', 'El nuevo alumno ha sido guardado.', 'success');
      }
      fetchAlumnos();
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al guardar el alumno.';
      Swal.fire('Error', msg, 'error');
    }
  };

  const handleEliminarAlumno = (alumno) => {
    Swal.fire({
      title: `¿Estás seguro de eliminar a ${alumno.nombre} ${alumno.apellido}?`,
      text: "¡No podrás revertir esto!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, ¡bórralo!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await alumnoService.deleteAlumno(alumno.id);
          Swal.fire('¡Eliminado!', 'El alumno ha sido eliminado.', 'success');
          fetchAlumnos();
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
          <Card.Title as="h2">Gestionar Alumnos</Card.Title>
          <Card.Text className="text-muted">
            Añade, edita o elimina las cuentas de los alumnos.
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
            + Agregar Nuevo Alumno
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
                  <th>Carrera</th>
                  <th>Fecha Creación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {alumnos.length === 0 ? (
                  <tr><td colSpan="5" className="text-center text-muted">No hay alumnos creados.</td></tr>
                ) : (
                  alumnos.map((alumno) => (
                    <tr key={alumno.id}>
                      <td>{alumno.rut}</td>
                      <td>{alumno.nombre} {alumno.apellido}</td>
                      <td>{alumno.carrera}</td>
                      <td>{format(new Date(alumno.fecha_creacion), 'dd/MM/yyyy')}</td>
                      <td>
                        <Button 
                          variant="info" 
                          size="sm" 
                          className="me-2"
                          onClick={() => handleOpenModalEditar(alumno)}
                        >
                          Editar
                        </Button>
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleEliminarAlumno(alumno)}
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
      <AlumnoModal 
        show={showModal}
        handleClose={handleCloseModal}
        handleSubmit={handleGuardarAlumno}
        alumnoEditar={alumnoParaEditar}
      />
    </Container>
  );
}

export default GestionarAlumnos;
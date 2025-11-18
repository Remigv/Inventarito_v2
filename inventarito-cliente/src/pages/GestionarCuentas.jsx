// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/GestionarCuentas.jsx

import React, { useState, useEffect, useCallback } from 'react';
// ¡Añadimos Container, Card, Row, Col!
import { Container, Table, Button, Spinner, Alert, Badge, Card, Row, Col } from 'react-bootstrap';
import userService from '../services/user.service';
import listasService from '../services/listas.service'; 
import UserModal from '../components/UserModal';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

function GestionarCuentas() {
  const { user: adminLogueado } = useAuth(); 
  
  const [users, setUsers] = useState([]);
  const [inventarios, setInventarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [userParaEditar, setUserParaEditar] = useState(null);

  // --- Funciones de Lógica (sin cambios) ---
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [resUsers, resInventarios] = await Promise.all([
        userService.getUsers(),
        listasService.getInventarios()
      ]);
      setUsers(resUsers.data);
      setInventarios(resInventarios.data);
      setError('');
    } catch (err) {
      setError('No se pudieron cargar los datos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenModalCrear = () => {
    setUserParaEditar(null);
    setShowModal(true);
  };
  const handleOpenModalEditar = (user) => {
    setUserParaEditar(user);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setUserParaEditar(null);
  };

  const handleGuardarUser = async (userData) => {
    try {
      if (userParaEditar) {
        await userService.updateUser(userParaEditar.id, userData);
        Swal.fire('¡Actualizado!', 'La cuenta ha sido actualizada.', 'success');
      } else {
        await userService.createUser(userData);
        Swal.fire('¡Creado!', 'La nueva cuenta ha sido guardada.', 'success');
      }
      fetchData();
      handleCloseModal();
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al guardar la cuenta.';
      Swal.fire('Error', msg, 'error');
    }
  };

  const handleEliminarUser = (user) => {
    if (user.id === adminLogueado.id) {
      Swal.fire('Acción no permitida', 'No puedes eliminar tu propia cuenta.', 'error');
      return;
    }
    Swal.fire({
      title: `¿Estás seguro de eliminar a ${user.nombre} ${user.apellido}?`,
      text: "¡No podrás revertir esto!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, ¡bórralo!'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await userService.deleteUser(user.id);
          Swal.fire('¡Eliminado!', 'La cuenta ha sido eliminada.', 'success');
          fetchData();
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
          <Card.Title as="h2">Gestionar Cuentas de Login</Card.Title>
          <Card.Text className="text-muted">
            Añade, edita o elimina las cuentas de Administradores y Operadores (tabla `tb_users`).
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
            + Agregar Nueva Cuenta
          </Button>
        </Card.Header>
        <Card.Body>
          {loading && <div className="text-center"><Spinner animation="border" /></div>}
          {error && <Alert variant="danger">{error}</Alert>}
          
          {!loading && !error && (
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Nombre Completo</th>
                  <th>Email (Usuario)</th>
                  <th>Cargo</th>
                  <th>Inventario Asignado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.nombre} {user.apellido}</td>
                    <td>{user.email}</td>
                    <td>
                      {user.cargo === 'admin' ? (
                        <Badge bg="danger">Admin</Badge>
                      ) : (
                        <Badge bg="info" text="dark">Operador</Badge>
                      )}
                    </td>
                    <td>
                      {user.inventario_id 
                        ? (inventarios.find(i => i.id === user.inventario_id)?.nombre || 'N/A')
                        : 'N/A'
                      }
                    </td>
                    <td>
                      <Button 
                        variant="info" 
                        size="sm" 
                        className="me-2"
                        onClick={() => handleOpenModalEditar(user)}
                        disabled={user.id === adminLogueado.id} 
                      >
                        Editar
                      </Button>
                      <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => handleEliminarUser(user)}
                        disabled={user.id === adminLogueado.id} 
                      >
                        Eliminar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* --- EL MODAL (Sin cambios) --- */}
      <UserModal 
        show={showModal}
        handleClose={handleCloseModal}
        handleSubmit={handleGuardarUser}
        userEditar={userParaEditar}
        listaInventarios={inventarios} 
      />
    </Container>
  );
}

export default GestionarCuentas;
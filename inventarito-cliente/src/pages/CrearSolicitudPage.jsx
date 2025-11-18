// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/CrearSolicitudPage.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Container, Row, Col, Form, Button, Alert, 
  Spinner, Card, Table, InputGroup, Badge 
} from 'react-bootstrap';
import { useAuth } from '../context/AuthContext'; 
import listasService from '../services/listas.service';
import solicitudService from '../services/solicitud.service';
import Swal from 'sweetalert2';
import Select from 'react-select'; // Para el dropdown de búsqueda

const INVENTARIO_ID_FIJO = 1; 

function CrearSolicitudPage() {
  // ... (Toda la lógica de useState, useEffect, handles... no cambia) ...
  const { user } = useAuth();
  const [salas, setSalas] = useState([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);
  const [salaId, setSalaId] = useState('');
  const [itemsDisponibles, setItemsDisponibles] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [itemQuantities, setItemQuantities] = useState({});
  const [carrito, setCarrito] = useState([]);
  const [error, setError] = useState('');
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [filtroItems, setFiltroItems] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadingDropdowns(true); setLoadingItems(true); setError('');
        const [resSalas, resItems] = await Promise.all([
          listasService.getSalas(),
          listasService.getItemsPorInventario(INVENTARIO_ID_FIJO)
        ]);
        setSalas(resSalas.data);
        setItemsDisponibles(resItems.data);
      } catch (err) { setError('Error al cargar datos iniciales.'); } 
      finally { setLoadingDropdowns(false); setLoadingItems(false); }
    };
    loadData();
  }, []);

  const handleAddItem = (item) => {
    const cantidad = parseInt(itemQuantities[item.id] || 0);
    if (cantidad <= 0) { setError('Cantidad debe ser mayor a 0.'); return; }
    if (cantidad > item.cantidad_disponible) { setError(`Max ${item.cantidad_disponible} disponibles.`); return; }
    if (carrito.find(i => i.id === item.id)) { setError('Item ya está en la solicitud.'); return; }
    setError('');
    setCarrito([...carrito, { ...item, cantidad_solicitada: cantidad }]);
  };
  const handleRemoveItem = (itemId) => setCarrito(carrito.filter(item => item.id !== itemId));
  const handleQuantityChange = (itemId, value) => setItemQuantities({ ...itemQuantities, [itemId]: value });

  const handleSubmitSolicitud = async (e) => {
    e.preventDefault();
    setLoadingSubmit(true); setError('');
    if (!salaId) { setError('Debes seleccionar una sala.'); setLoadingSubmit(false); return; }
    if (carrito.length === 0) { setError('Tu solicitud está vacía.'); setLoadingSubmit(false); return; }
    
    const dataParaAPI = {
      inventarioId: INVENTARIO_ID_FIJO,
      salaId: parseInt(salaId),
      carrito: carrito.map(item => ({ id: item.id, cantidad_solicitada: item.cantidad_solicitada }))
    };
    try {
      const response = await solicitudService.createSolicitud(dataParaAPI);
      setLoadingSubmit(false);
      Swal.fire({
        title: '¡Solicitud Creada!',
        text: `Tu solicitud (N° ${response.data.solicitudId}) ha sido enviada y está pendiente.`,
        icon: 'success',
        confirmButtonText: 'Entendido'
      });
      setCarrito([]); setItemQuantities({}); setSalaId(''); setFiltroItems('');
    } catch (err) {
      setLoadingSubmit(false);
      const msg = err.response?.data?.message || 'Error al enviar la solicitud.';
      Swal.fire('Error', msg, 'error');
    }
  };

  const itemsFiltrados = itemsDisponibles.filter(item => 
    item.nombre.toLowerCase().includes(filtroItems.toLowerCase())
  );

  // --- El Render (la vista) ---
  return (
    <Container fluid className="p-0">
    
      {/* ¡NUEVO! Tarjeta para el Título y Párrafo */}
      <Card className="shadow-sm mb-3">
        <Card.Body>
          <Card.Title as="h2">Crear Nueva Solicitud (Pañol)</Card.Title>
          <Card.Text className="text-muted">
            Pide herramientas y consumibles del pañol.
          </Card.Text>
        </Card.Body>
      </Card>
      
      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

      <Form onSubmit={handleSubmitSolicitud}>
        <Row>
          {/* === Columna Izquierda: Formulario y Items === */}
          <Col md={7}>
            {/* --- Tarjeta 1: Selección de Sala --- */}
            <Card className="shadow-sm mb-3">
              <Card.Header>Paso 1: Selecciona una Sala de Destino</Card.Header>
              <Card.Body>
                {loadingDropdowns ? <Spinner animation="border" size="sm" /> : (
                  <Form.Group>
                    <Form.Label>Sala de Destino</Form.Label>
                    <Form.Select 
                      value={salaId} 
                      onChange={(e) => setSalaId(e.target.value)}
                      required
                    >
                      <option value="">Selecciona una sala...</option>
                      {salas.map(s => (
                        <option key={s.id} value={s.id}>{s.nombre_sala}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                )}
              </Card.Body>
            </Card>

            {/* --- Tarjeta 2: Items Disponibles (Pañol) --- */}
            <Card className="shadow-sm">
              <Card.Header>
                <Row>
                  <Col md={6} className="d-flex align-items-center">
                    Paso 2: Agrega Items del Pañol
                  </Col>
                  <Col md={6}>
                    <Form.Control
                      type="text"
                      placeholder="Buscar item (ej: 'Taladro')..."
                      value={filtroItems}
                      onChange={(e) => setFiltroItems(e.target.value)}
                      disabled={loadingItems}
                    />
                  </Col>
                </Row>
              </Card.Header>
              <Card.Body>
                {loadingItems ? <Spinner animation="border" size="sm" /> : (
                  <Table striped hover size="sm">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Tipo</th>
                        <th>Disp.</th>
                        <th style={{width: '180px'}}>Cantidad a Pedir</th>
                      </tr>
                    </thead>
                    <tbody>
                      {itemsFiltrados.length > 0 ? (
                        itemsFiltrados.map(item => (
                          <tr key={item.id}>
                            <td>{item.nombre}</td>
                            <td>
                              {item.tipo_item === 'Retornable' ? (
                                <Badge bg="info" text="dark">Retornable</Badge>
                              ) : (
                                <Badge bg="secondary">Consumible</Badge>
                              )}
                            </td>
                            <td>{item.cantidad_disponible}</td>
                            <td>
                              <InputGroup size="sm">
                                <Form.Control
                                  type="number"
                                  min="1"
                                  max={item.cantidad_disponible}
                                  value={itemQuantities[item.id] || ''}
                                  onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                                  placeholder="0"
                                />
                                <Button variant="outline-primary" onClick={() => handleAddItem(item)}>
                                  +
                                </Button>
                              </InputGroup>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="text-center text-muted">
                            No se encontraron items con ese nombre.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>

          {/* === Columna Derecha: Carrito y Envío === */}
          <Col md={5}>
            <Card className="sticky-top shadow-sm" style={{top: '20px'}}>
              <Card.Header>Paso 3: Revisa tu Solicitud</Card.Header>
              <Card.Body>
                {carrito.length === 0 ? (
                  <p className="text-muted text-center">Tu solicitud está vacía.</p>
                ) : (
                  <Table striped size="sm">
                    <thead>
                      <tr><th>Item</th><th>Cant.</th><th>Acción</th></tr>
                    </thead>
                    <tbody>
                      {carrito.map(item => (
                        <tr key={item.id}>
                          <td>{item.nombre}</td>
                          <td>{item.cantidad_solicitada}</td>
                          <td>
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleRemoveItem(item.id)}
                            >
                              Quitar
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
              <Card.Footer>
                <div className="d-grid">
                  <Button 
                    variant="success" 
                    type="submit" 
                    disabled={loadingSubmit}
                  >
                    {loadingSubmit ? (
                      <Spinner as="span" animation="border" size="sm" />
                    ) : (
                      'Enviar Solicitud'
                    )}
                  </Button>
                </div>
              </Card.Footer>
            </Card>
          </Col>
        </Row>
      </Form>
    </Container>
  );
}

export default CrearSolicitudPage;
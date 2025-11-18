// Contenido CORREGIDO (con Cards) para: inventarito-cliente/src/pages/OperadorCrearSolicitud.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Container, Row, Col, Form, Button, Alert, 
  Spinner, Card, Table, InputGroup, Badge 
} from 'react-bootstrap';
import { useAuth } from '../context/AuthContext'; 
import listasService from '../services/listas.service';
import solicitudService from '../services/solicitud.service';
import Swal from 'sweetalert2';
import Select from 'react-select'; 

function OperadorCrearSolicitud() {
  const { user } = useAuth(); // El Operador o Admin
  
  // --- (Toda la lógica de useState, useEffect, handles... - SIN CAMBIOS) ---
  const [inventarios, setInventarios] = useState([]);
  const [salas, setSalas] = useState([]);
  const [solicitantes, setSolicitantes] = useState([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);
  const [inventarioId, setInventarioId] = useState('');
  const [salaId, setSalaId] = useState('');
  const [solicitante, setSolicitante] = useState(null);
  const [itemsDisponibles, setItemsDisponibles] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [itemQuantities, setItemQuantities] = useState({});
  const [filtroItems, setFiltroItems] = useState('');
  const [carrito, setCarrito] = useState([]);
  const [error, setError] = useState('');
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoadingDropdowns(true);
        const [resInv, resSalas, resSol] = await Promise.all([
          listasService.getInventarios(),
          listasService.getSalas(),
          listasService.getSolicitantes()
        ]);
        setInventarios(resInv.data);
        setSalas(resSalas.data);
        const solicitantesFormateados = resSol.data.map(s => ({
          value: s.id, 
          label: s.nombre, 
          tipo_solicitante: s.tipo_solicitante
        }));
        setSolicitantes(solicitantesFormateados);
        if (user.cargo === 'operador' && user.inventarioId) {
          setInventarioId(user.inventarioId);
        }
      } catch (err) { setError('Error al cargar datos iniciales.'); } 
      finally { setLoadingDropdowns(false); }
    };
    loadData();
  }, [user.cargo, user.inventarioId]);

  useEffect(() => {
    if (!inventarioId) {
      setItemsDisponibles([]);
      return;
    }
    const fetchItems = async () => {
      try {
        setLoadingItems(true); setError('');
        const response = await listasService.getItemsPorInventario(inventarioId);
        setItemsDisponibles(response.data);
        setItemQuantities({});
      } catch (err) { setError('Error al cargar items del inventario.'); } 
      finally { setLoadingItems(false); }
    };
    fetchItems();
  }, [inventarioId]);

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
    if (!salaId || !inventarioId || !solicitante) {
      setError('Debes seleccionar un Solicitante, Inventario y Sala.');
      setLoadingSubmit(false); return;
    }
    if (carrito.length === 0) {
      setError('Tu solicitud está vacía.');
      setLoadingSubmit(false); return;
    }
    const dataParaAPI = {
      inventarioId: parseInt(inventarioId),
      salaId: parseInt(salaId),
      solicitante_id: solicitante.value, 
      tipo_solicitante: solicitante.tipo_solicitante,
      carrito: carrito.map(item => ({ id: item.id, cantidad_solicitada: item.cantidad_solicitada }))
    };
    try {
      const response = await solicitudService.createSolicitud(dataParaAPI);
      setLoadingSubmit(false);
      Swal.fire({
        title: '¡Solicitud Creada!',
        text: `Solicitud (N° ${response.data.solicitudId}) creada a nombre de ${solicitante.label}.`,
        icon: 'success',
        confirmButtonText: 'Entendido'
      });
      setCarrito([]); setItemQuantities({}); setSalaId('');
      setSolicitante(null); setFiltroItems('');
      if (user.cargo !== 'operador') {
        setInventarioId('');
        setItemsDisponibles([]);
      }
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
    // ¡NUEVO! Usamos un <Container fluid> para el padding
    <Container fluid className="p-0">
    
      {/* ¡NUEVO! Tarjeta para el Título y Párrafo */}
      <Card className="shadow-sm mb-3">
        <Card.Body>
          <Card.Title as="h2">Crear Solicitud (Operador)</Card.Title>
          <Card.Text className="text-muted">
            Registra una solicitud en persona a nombre de un docente, alumno o administrativo.
          </Card.Text>
        </Card.Body>
      </Card>
      
      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

      <Form onSubmit={handleSubmitSolicitud}>
        <Row>
          {/* === Columna Izquierda: Formulario y Items === */}
          <Col md={7}>
            {/* --- Tarjeta 1: Selección General --- */}
            <Card className="shadow-sm mb-3">
              <Card.Header>Paso 1: Datos de la Solicitud</Card.Header>
              <Card.Body>
                {loadingDropdowns ? <Spinner animation="border" size="sm" /> : (
                  <Row>
                    {/* --- Dropdown de Solicitante --- */}
                    <Col md={12} className="mb-3">
                      <Form.Group>
                        <Form.Label>Solicitante (a nombre de quién)</Form.Label>
                        <Select
                          options={solicitantes}
                          value={solicitante}
                          onChange={setSolicitante}
                          placeholder="Buscar solicitante (ej: 'Profesor Docente')..."
                          isClearable
                        />
                      </Form.Group>
                    </Col>
                    
                    {/* --- Lógica de Rol --- */}
                    {user.cargo === 'admin' && (
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label>Inventario (Bodega)</Form.Label>
                          <Form.Select 
                            value={inventarioId} 
                            onChange={(e) => setInventarioId(e.target.value)}
                            required
                          >
                            <option value="">Selecciona un inventario...</option>
                            {inventarios.map(inv => (
                              <option key={inv.id} value={inv.id}>{inv.nombre}</option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    )}
                    
                    <Col md={user.cargo === 'admin' ? 6 : 12}>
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
                    </Col>
                  </Row>
                )}
              </Card.Body>
            </Card>

            {/* --- Tarjeta 2: Items Disponibles --- */}
            {inventarioId && (
              <Card className="shadow-sm">
                <Card.Header>
                  <Row>
                    <Col md={6} className="d-flex align-items-center">
                      Paso 2: Agrega Items del Inventario
                    </Col>
                    <Col md={6}>
                      <Form.Control
                        type="text"
                        placeholder="Buscar item..."
                        value={filtroItems}
                        onChange={(e) => setFiltroItems(e.target.value)}
                        disabled={loadingItems}
                      />
                    </Col>
                  </Row>
                </Card.Header>
                <Card.Body>
                  {loadingItems ? <div className="text-center"><Spinner animation="border" size="sm" /></div> : (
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
                        <tr><td colSpan="4" className="text-center text-muted">No se encontraron items.</td></tr>
                      )}
                    </tbody>
                  </Table>
                )}
                </Card.Body>
              </Card>
            )}
          </Col>

          {/* === Columna Derecha: Carrito y Envío === */}
          <Col md={5}>
            <Card className="sticky-top shadow-sm" style={{top: '20px'}}>
              <Card.Header>Paso 3: Revisa la Solicitud</Card.Header>
              <Card.Body>
                {carrito.length === 0 ? (
                  <p className="text-muted text-center">Tu solicitud está vacía.</p>
                ) : (
                  <Table striped size="sm">
                    <thead><tr><th>Item</th><th>Cant.</th><th>Acción</th></tr></thead>
                    <tbody>
                      {carrito.map(item => (
                        <tr key={item.id}>
                          <td>{item.nombre}</td>
                          <td>{item.cantidad_solicitada}</td>
                          <td>
                            <Button variant="outline-danger" size="sm" onClick={() => handleRemoveItem(item.id)}>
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
                      'Registrar Solicitud'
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

export default OperadorCrearSolicitud;
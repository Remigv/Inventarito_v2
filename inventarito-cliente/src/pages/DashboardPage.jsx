// Contenido COMPLETO y "Potente" (Admin) para: inventarito-cliente/src/pages/DashboardPage.jsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Container, Row, Col, Card, Spinner, Alert, Button, Table, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import dashboardService from '../services/dashboard.service';
import { format } from 'date-fns';
import './DashboardPage.css'; // (CSS para las 'small-box')
import { 
  CollectionFill, BoxArrowUpRight, ExclamationTriangleFill, 
  ArchiveFill, ArrowRightCircleFill, PeopleFill, Building, BoxSeamFill
} from 'react-bootstrap-icons';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Title, Tooltip, Legend,
} from 'chart.js';
import { Bar, Doughnut, Pie } from 'react-chartjs-2'; // <-- Añadido Pie

ChartJS.register(
  CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend
);

// ... (Las funciones ChartHoras y ChartDias no cambian) ...
function ChartHoras({ dataApi }) {
  const labels = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);
  const dataPoints = new Array(24).fill(0);
  dataApi.forEach(item => { dataPoints[item.hora] = item.total; });
  const data = {
    labels: labels,
    datasets: [{
      label: 'N° de Solicitudes', data: dataPoints, backgroundColor: 'rgba(54, 162, 235, 0.6)',
      borderColor: 'rgba(54, 162, 235, 1)', borderWidth: 1,
    }]
  };
  const options = { responsive: true, plugins: { legend: { display: false }, title: { display: true, text: 'Horas Pico de Solicitudes' }, }, };
  return <Bar options={options} data={data} />;
}
function ChartDias({ dataApi }) {
  const labels = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const dataPoints = new Array(7).fill(0);
  dataApi.forEach(item => { dataPoints[item.dia_num - 1] = item.total; });
  const data = {
    labels: labels,
    datasets: [{
      label: 'N° de Solicitudes', data: dataPoints,
      backgroundColor: [
        'rgba(255, 99, 132, 0.6)', 'rgba(54, 162, 235, 0.6)', 'rgba(255, 206, 86, 0.6)',
        'rgba(75, 192, 192, 0.6)', 'rgba(153, 102, 255, 0.6)', 'rgba(255, 159, 64, 0.6)',
        'rgba(199, 199, 199, 0.6)',
      ],
      borderWidth: 1,
    }]
  };
  const options = { responsive: true, plugins: { legend: { position: 'right' }, title: { display: true, text: 'Solicitudes por Día de la Semana' }, }, };
  return <Doughnut data={data} options={options} />;
}

// =======================================================
// --- Sub-Componente: Dashboard del OPERADOR (Sin cambios) ---
// =======================================================
function OperadorDashboard() {
  // ... (El código de OperadorDashboard no cambia) ...
  const [kpis, setKpis] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        const [kpiRes, analyticsRes] = await Promise.all([
          dashboardService.getOperadorKpis(),
          dashboardService.getOperadorAnalytics()
        ]);
        setKpis(kpiRes.data);
        setAnalytics(analyticsRes.data);
      } catch (err) { setError("No se pudieron cargar las estadísticas."); } 
      finally { setLoading(false); }
    };
    fetchAllData();
  }, []);
  if (loading) return <Spinner animation="border" />;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!kpis || !analytics) return <Alert variant="warning">No hay datos.</Alert>;
  return (
    <>
      <Row>
        <Col md={3} className="mb-3">
          <div className="small-box bg-warning">
            <div className="inner"><h3>{kpis.kpi_pendientes}</h3><p>Solicitudes Pendientes</p></div>
            <div className="icon-bg"><ExclamationTriangleFill /></div>
            <Link to="/gestionar-solicitudes?estado=Pendiente" className="small-box-footer">Ver solicitudes <ArrowRightCircleFill className="ms-1" /></Link>
          </div>
        </Col>
        <Col md={3} className="mb-3">
          <div className="small-box bg-primary">
            <div className="inner"><h3>{kpis.kpi_prestados}</h3><p>Items Prestados</p></div>
            <div className="icon-bg"><BoxArrowUpRight /></div>
            <Link to="/gestionar-solicitudes?estado=Entregada" className="small-box-footer">Gestionar devoluciones <ArrowRightCircleFill className="ms-1" /></Link>
          </div>
        </Col>
        <Col md={3} className="mb-3">
          <div className="small-box bg-danger">
            <div className="inner"><h3>{kpis.kpi_stock_bajo}</h3><p>Items Stock Bajo</p></div>
            <div className="icon-bg"><ArchiveFill /></div>
            <Link to="/gestionar-items" className="small-box-footer">Revisar inventario <ArrowRightCircleFill className="ms-1" /></Link>
          </div>
        </Col>
        <Col md={3} className="mb-3">
          <div className="small-box bg-success">
            <div className="inner"><h3>{kpis.kpi_total_items}</h3><p>Tipos de Items Totales</p></div>
            <div className="icon-bg"><CollectionFill /></div>
            <Link to="/gestionar-items" className="small-box-footer">Ver inventario <ArrowRightCircleFill className="ms-1" /></Link>
          </div>
        </Col>
      </Row>
      <Row className="mt-4">
        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Body><ChartHoras dataApi={analytics.solicitudesPorHora} /></Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Body><ChartDias dataApi={analytics.solicitudesPorDia} /></Card.Body>
          </Card>
        </Col>
      </Row>
      <Row className="mt-4">
        <Col>
          <Card className="shadow-sm">
            <Card.Header>Top 5 Solicitantes</Card.Header>
            <Card.Body>
              <Table striped hover size="sm">
                <thead><tr><th>#</th><th>Nombre</th><th>Tipo</th><th>Total Solicitudes</th></tr></thead>
                <tbody>
                  {analytics.topSolicitantes.map((user, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{user.nombre}</td>
                      <td className="text-capitalize">{user.tipo}</td>
                      <td><strong>{user.total}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}

// =======================================================
// --- Sub-Componente: Dashboard del DOCENTE (Sin cambios) ---
// =======================================================
function DocenteDashboard() {
  // ... (El código del DocenteDashboard no cambia) ...
  const { user } = useAuth();
  const [prestamos, setPrestamos] = useState([]);
  const [loadingPrestamos, setLoadingPrestamos] = useState(true);
  const [errorPrestamos, setErrorPrestamos] = useState('');
  useEffect(() => {
    const fetchPrestamos = async () => {
      try {
        setLoadingPrestamos(true);
        const response = await dashboardService.getSolicitantePrestamos(); 
        setPrestamos(response.data);
      } catch (err) { setErrorPrestamos('No se pudieron cargar tus préstamos.'); } 
      finally { setLoadingPrestamos(false); }
    };
    fetchPrestamos();
  }, []);
  return (
    <Row>
      <Col md={8}>
        <Card className="shadow-sm mb-3">
          <Card.Header>Acciones Rápidas</Card.Header>
          <Card.Body>
            <Card.Title>¡Bienvenido, {user.nombre}!</Card.Title>
            <Card.Text>Desde aquí podrás gestionar tus solicitudes de pañol.</Card.Text>
            <div className="d-grid gap-2 d-md-flex">
              <Button as={Link} to="/crear-solicitud" variant="primary" size="lg" className="me-md-2">
                Crear Nueva Solicitud
              </Button>
              <Button as={Link} to="/mis-solicitudes" variant="outline-secondary" size="lg">
                Ver Mis Solicitudes
              </Button>
            </div>
          </Card.Body>
        </Card>
      </Col>
      <Col md={4}>
        <Card className="shadow-sm">
          <Card.Header className="bg-primary text-white">
            Mis Items Prestados (Pendientes de Devolución)
          </Card.Header>
          <Card.Body style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {loadingPrestamos && <Spinner animation="border" size="sm" />}
            {errorPrestamos && <Alert variant="danger">{errorPrestamos}</Alert>}
            {!loadingPrestamos && !errorPrestamos && (
              <>
                {prestamos.length === 0 ? (
                  <p className="text-muted text-center">¡No tienes items pendientes por devolver!</p>
                ) : (
                  <Table hover size="sm">
                    <thead><tr><th>Item</th><th>Cant.</th><th>Fecha Préstamo</th></tr></thead>
                    <tbody>
                      {prestamos.map(p => (
                        <tr key={p.id}>
                          <td>{p.item.nombre}</td>
                          <td><Badge bg="primary">{p.cantidad_solicitada}</Badge></td>
                          <td>{format(new Date(p.updatedAt), 'dd/MM/yy')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </>
            )}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}

// =======================================================
// --- ¡NUEVO! Sub-Componente: Dashboard del SUPER-ADMIN ---
// =======================================================
function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const response = await dashboardService.getAdminAnalytics();
        setStats(response.data);
      } catch (err) {
        setError("No se pudieron cargar las estadísticas de Admin.");
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  // Preparamos los datos para el gráfico de actividad
  const chartData = {
    labels: stats?.actividadPorInventario.map(inv => inv.inventario.nombre) || [],
    datasets: [{
      label: 'N° de Solicitudes',
      data: stats?.actividadPorInventario.map(inv => inv.total_solicitudes) || [],
      backgroundColor: [
        'rgba(255, 99, 132, 0.6)',
        'rgba(54, 162, 235, 0.6)',
        'rgba(255, 206, 86, 0.6)',
        'rgba(75, 192, 192, 0.6)',
      ],
      borderWidth: 1,
    }]
  };
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Actividad por Inventario' },
    },
  };
  
  if (loading) return <Spinner animation="border" />;
  if (error) return <Alert variant="danger">{error}</Alert>;
  if (!stats) return <Alert variant="warning">No hay datos.</Alert>;

  return (
    <>
      {/* --- Fila 1: KPIs (small-box) --- */}
      <Row>
        <Col md={3} className="mb-3">
          <div className="small-box bg-info">
            <div className="inner">
              <h3>{stats.kpi_total_operadores}</h3>
              <p>Cuentas de Operador</p>
            </div>
            <div className="icon-bg"><PeopleFill /></div>
            <Link to="/gestionar-cuentas" className="small-box-footer">Gestionar cuentas <ArrowRightCircleFill className="ms-1" /></Link>
          </div>
        </Col>
        <Col md={3} className="mb-3">
          <div className="small-box bg-success">
            <div className="inner">
              <h3>{stats.kpi_total_inventarios}</h3>
              <p>Inventarios Creados</p>
            </div>
            <div className="icon-bg"><Building /></div>
            <Link to="/gestionar-inventarios" className="small-box-footer">Gestionar inventarios <ArrowRightCircleFill className="ms-1" /></Link>
          </div>
        </Col>
        <Col md={3} className="mb-3">
          <div className="small-box bg-secondary">
            <div className="inner">
              <h3>{stats.kpi_total_items}</h3>
              <p>Items Totales (Global)</p>
            </div>
            <div className="icon-bg"><BoxSeamFill /></div>
            <span className="small-box-footer" style={{cursor: 'default'}}>Stock total del sistema</span>
          </div>
        </Col>
      </Row>

      {/* --- Fila 2: Gráfico y Accesos Rápidos --- */}
      <Row className="mt-4">
        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header>Actividad de Solicitudes (Global)</Card.Header>
            <Card.Body>
              <Pie data={chartData} options={chartOptions} />
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header>Accesos Rápidos (Admin)</Card.Header>
            <Card.Body>
              <div className="d-grid gap-2">
                <Button as={Link} to="/gestionar-cuentas" variant="primary" size="lg">
                  <PeopleFill className="me-2" /> Gestionar Cuentas
                </Button>
                <Button as={Link} to="/gestionar-inventarios" variant="outline-secondary" size="lg">
                  <Building className="me-2" /> Gestionar Inventarios
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}


// =======================================================
// --- Componente Principal de la Página --- (¡ACTUALIZADO!)
// =======================================================
function DashboardPage() {
  const { user } = useAuth(); // Obtenemos al usuario para saber su rol

  return (
    // ¡NUEVO! Usamos Container fluid y p-0
    <Container fluid className="p-0">
    
      {/* ¡NUEVO! Tarjeta para el Título y Párrafo */}
      <Card className="shadow-sm mb-3">
        <Card.Body>
          <Card.Title as="h2">¡Bienvenido al Dashboard!</Card.Title>
          <Card.Text className="text-muted">
            Hola, <strong>{user.nombre} {user.apellido}</strong>. Has iniciado sesión como <strong className="text-capitalize">{user.cargo}</strong>.
          </Card.Text>
        </Card.Body>
      </Card>
      
      {/* --- ¡LÓGICA DE ROL! --- */}
      
      {user.cargo === 'operador' && <OperadorDashboard />}
      
      {user.cargo === 'docente' && <DocenteDashboard />}
      
      {user.cargo === 'alumno' && (
        <Card className="shadow-sm"><Card.Body>
          <Alert variant="info" className="m-0">El dashboard para alumnos está en construcción.</Alert>
        </Card.Body></Card>
      )}
      
      {/* --- ¡AHORA SÍ! --- */}
      {user.cargo === 'admin' && <AdminDashboard />}

    </Container>
  );
}

export default DashboardPage;
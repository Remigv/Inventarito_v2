// Contenido COMPLETO y CORREGIDO (Scroll) para: inventarito-cliente/src/components/AppLayout.jsx

import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Navbar, Offcanvas, Button } from 'react-bootstrap';
import { List, BoxArrowRight, MoonStarsFill, SunFill } from 'react-bootstrap-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import SidebarMenu from './SidebarMenu';
import './AppLayout.css';

function AppLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth(); 
  const { theme, toggleTheme } = useTheme(); 
  
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  
  const handleLogout = () => {
    handleClose(); 
    logout(); 
  };

  const BottomButtons = () => (
    <>
      <Button 
        variant={theme === 'light' ? 'outline-secondary' : 'outline-light'} 
        className="w-100 sidebar-theme-toggle"
        onClick={toggleTheme}
      >
        {theme === 'light' ? 
          <><MoonStarsFill className="me-2" /> Modo Oscuro</> : 
          <><SunFill className="me-2" /> Modo Claro</>
        }
      </Button>
      <Button variant="outline-danger" className="w-100 sidebar-logout" onClick={handleLogout}>
        <BoxArrowRight className="me-2" /> Cerrar Sesión
      </Button>
    </>
  );

  return (
    <div className="layout-wrapper">
      
      {/* === BARRA LATERAL (PC) === */}
      <div className="col-md-3 col-lg-2 d-none d-md-block sidebar">
        <div className="sidebar-menu-wrapper"> 
          <h3 className="sidebar-title" onClick={() => navigate('/dashboard')} style={{cursor: 'pointer'}}>
            Inventarito V2
          </h3>
          <SidebarMenu /> 
          <BottomButtons />
        </div>
      </div>
      
      {/* === CONTENIDO PRINCIPAL (PC Y MÓVIL) === */}
      {/* ¡CAMBIO! El padding ahora está aquí, en el CSS de .main-content */}
      <div className="main-content">
        
        {/* --- Barra Superior para Móvil --- */}
        <Navbar expand={false} className="d-md-none sticky-top top-navbar">
          <Container fluid>
            <Navbar.Toggle 
              aria-controls="offcanvasNavbar" 
              onClick={handleShow}
              className="border-0 text-white"
            >
              <List size={30} />
            </Navbar.Toggle>
            <Navbar.Brand onClick={() => navigate('/dashboard')} className="text-white">
              Inventarito V2
            </Navbar.Brand>
          </Container>
        </Navbar>

        {/* --- Contenido de la Página --- */}
        {/* ¡CAMBIO! Quitamos el div con padding de aquí */}
        <Outlet /> 
      </div>

      {/* === MENÚ MÓVIL (Offcanvas) === */}
      <Offcanvas 
        show={show} 
        onHide={handleClose} 
        placement="start"
        className="sidebar"
      >
        <Offcanvas.Header closeButton closeVariant="white">
          <Offcanvas.Title className="sidebar-title" style={{padding: 0, border: 0}}>
            Menú Principal
          </Offcanvas.Title>
        </Offcanvas.Header>
        
        <Offcanvas.Body style={{ display: 'flex', flexDirection: 'column', padding: '10px' }}>
          <SidebarMenu onLinkClick={handleClose} />
          <BottomButtons />
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
}

export default AppLayout;
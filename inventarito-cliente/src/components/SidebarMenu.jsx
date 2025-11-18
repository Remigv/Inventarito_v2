// Contenido CORREGIDO para: inventarito-cliente/src/components/SidebarMenu.jsx
// (Se eliminaron los botones de "Modo Oscuro" y "Cerrar Sesión" de este archivo)

import React from 'react';
import { NavLink } from 'react-router-dom';
import { Nav, NavDropdown } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

// Importamos los iconos
import { 
  HouseDoorFill, BoxSeamFill, Files, DoorClosedFill, 
  PersonPlusFill, MortarboardFill, PersonWorkspace,
  FileEarmarkPlusFill, FileEarmarkTextFill, PeopleFill, Building
} from 'react-bootstrap-icons';

// Le pasamos una función 'onLinkClick'
function SidebarMenu({ onLinkClick = () => {} }) {
  const { user } = useAuth();
  
  const getNavLinkClass = ({ isActive }) => {
    return isActive ? 'sidebar-link active' : 'sidebar-link';
  };

  const getDropdownNavLinkClass = ({ isActive }) => {
    return isActive ? 'dropdown-item active' : 'dropdown-item';
  };
  
  const handleNavLinkClick = () => {
    onLinkClick();
  };

  return (
    <>
      {/* Panel de Usuario */}
      <div className="sidebar-user-panel">
        <strong>{user?.nombre} {user?.apellido}</strong>
        <br />
        <small className="text-success text-capitalize">{user?.cargo}</small>
      </div>
      
      {/* ¡CAMBIO! El Nav ahora tiene una clase para que haga scroll */}
      <Nav className="flex-column sidebar-nav">
        
        <NavLink to="dashboard" className={getNavLinkClass} onClick={handleNavLinkClick}>
          <HouseDoorFill className="me-2" /> Dashboard
        </NavLink>
        
        {/* --- Lógica de Roles --- */}
        
        {user?.cargo === 'admin' && (
          <>
            <h6 className="sidebar-header">GESTIÓN (ADMIN)</h6>
            <NavLink to="gestionar-inventarios" className={getNavLinkClass} onClick={handleNavLinkClick}>
              <Building className="me-2" /> Gestionar Inventarios
            </NavLink>
            <NavLink to="gestionar-cuentas" className={getNavLinkClass} onClick={handleNavLinkClick}>
              <PeopleFill className="me-2" /> Gestionar Cuentas
            </NavLink>
          </>
        )}

        {user?.cargo === 'operador' && (
          <>
            <h6 className="sidebar-header">OPERACIÓN</h6>
            <NavLink to="crear-solicitud-operador" className={getNavLinkClass} onClick={handleNavLinkClick}><FileEarmarkPlusFill className="me-2" /> Crear Solicitud</NavLink>
            <NavLink to="gestionar-solicitudes" className={getNavLinkClass} onClick={handleNavLinkClick}><Files className="me-2" /> Gestionar Solicitudes</NavLink>
            <NavLink to="gestionar-items" className={getNavLinkClass} onClick={handleNavLinkClick}><BoxSeamFill className="me-2" /> Gestionar Mi Inventario</NavLink>
            <NavLink to="gestionar-salas" className={getNavLinkClass} onClick={handleNavLinkClick}><DoorClosedFill className="me-2" /> Gestionar Salas</NavLink>
            <h6 className="sidebar-header">REGISTROS</h6>
            <NavDropdown 
              title={<><PersonPlusFill className="me-2" /> Gestionar Usuarios</>}
              id="registros-dropdown"
              menuVariant="dark" as="div" className="sidebar-link"
            >
              <NavLink to="gestionar-docentes" className={getDropdownNavLinkClass} onClick={handleNavLinkClick}><PersonWorkspace className="me-2" /> Docentes</NavLink>
              <NavLink to="gestionar-alumnos" className={getDropdownNavLinkClass} onClick={handleNavLinkClick}><MortarboardFill className="me-2" /> Alumnos</NavLink>
              <NavLink to="gestionar-administrativos" className={getDropdownNavLinkClass} onClick={handleNavLinkClick}><PersonPlusFill className="me-2" /> Administrativos</NavLink>
            </NavDropdown>
          </>
        )}
        
        {user?.cargo === 'docente' && (
          <>
            <h6 className="sidebar-header">SOLICITANTE</h6>
            <NavLink to="crear-solicitud" className={getNavLinkClass} onClick={handleNavLinkClick}><FileEarmarkPlusFill className="me-2" /> Crear Nueva Solicitud</NavLink>
            <NavLink to="mis-solicitudes" className={getNavLinkClass} onClick={handleNavLinkClick}><FileEarmarkTextFill className="me-2" /> Mis Solicitudes</NavLink>
          </>
        )}
        
      </Nav>

      {/* --- Los botones "Modo Oscuro" y "Cerrar Sesión" fueron REMOVIDOS de aquí --- */}
    </>
  );
}

export default SidebarMenu;
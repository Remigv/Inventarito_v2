// Contenido para: inventarito-cliente/src/components/DataTable.jsx

import React, { useState, useMemo } from 'react';
import { Table, Button, Form, Pagination, InputGroup, Row, Col } from 'react-bootstrap';
import { Search } from 'react-bootstrap-icons';

// columns: Array de objetos { header: "Nombre", accessor: "nombre" (o función) }
// data: Array de datos
// onCreate: Función para el botón "Agregar Nuevo" (opcional)
// itemsPerPage: Cantidad de filas (por defecto 10)
function DataTable({ columns, data, onCreate, createLabel = "Agregar Nuevo", itemsPerPage = 10 }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // 1. Filtrar datos (Búsqueda)
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    return data.filter(item => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [data, searchTerm]);

  // 2. Paginación
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  // Resetear página si se busca
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <>
      {/* Barra Superior: Botón Agregar y Buscador */}
      <Row className="mb-3 align-items-center">
        <Col xs={12} md={6}>
          {onCreate && (
            <Button variant="primary" onClick={onCreate}>
              + {createLabel}
            </Button>
          )}
        </Col>
        <Col xs={12} md={6}>
          <InputGroup>
            <InputGroup.Text><Search /></InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Buscar en esta tabla..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </Col>
      </Row>

      {/* Tabla */}
      <Table striped bordered hover responsive>
        <thead>
          <tr>
            {columns.map((col, index) => (
              <th key={index}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {currentItems.length > 0 ? (
            currentItems.map((item, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((col, colIndex) => (
                  <td key={colIndex}>
                    {/* Si 'accessor' es función, ejecútala. Si es string, úsalo como llave */}
                    {typeof col.accessor === 'function' 
                      ? col.accessor(item) 
                      : item[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="text-center text-muted">
                No se encontraron resultados.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center mt-3">
          <Pagination>
            <Pagination.Prev 
              onClick={() => handlePageChange(currentPage - 1)} 
              disabled={currentPage === 1} 
            />
            {[...Array(totalPages)].map((_, i) => (
              <Pagination.Item 
                key={i + 1} 
                active={i + 1 === currentPage}
                onClick={() => handlePageChange(i + 1)}
              >
                {i + 1}
              </Pagination.Item>
            ))}
            <Pagination.Next 
              onClick={() => handlePageChange(currentPage + 1)} 
              disabled={currentPage === totalPages} 
            />
          </Pagination>
        </div>
      )}
    </>
  );
}

export default DataTable;
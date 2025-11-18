// Contenido COMPLETO y CORREGIDO para: inventarito-cliente/src/context/AuthContext.jsx

import React, { createContext, useState, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/auth.service';

// 1. Creamos el "Contexto"
const AuthContext = createContext(null);

// 2. Creamos un "Hook" personalizado
// --- ¡AQUÍ ESTÁ LA CORRECCIÓN! ---
// Añadimos 'export' para que otros archivos (como LoginPage) puedan importarlo.
export const useAuth = () => {
  return useContext(AuthContext);
};
// --- FIN DE LA CORRECCIÓN ---

// 3. Creamos el "Proveedor" (el componente que "envuelve" nuestra App)
export function AuthProvider({ children }) {
  // 4. Guardamos los datos del usuario en un "estado"
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    try {
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error("Error al parsear usuario de localStorage", error);
      return null;
    }
  });

  // Este es el Hook para navegar
  const navigate = useNavigate();

  // 5. Función de LOGIN (la llamará la página de Login)
  const login = useCallback(async (email, password) => {
    try {
      const response = await authService.login(email, password);
      setUser(response.data);
      localStorage.setItem('user', JSON.stringify(response.data));
      navigate('/dashboard');
    } catch (error) {
      const errorMessage =
        (error.response && error.response.data && error.response.data.message) ||
        'Error desconocido. Intente de nuevo.';
      throw new Error(errorMessage);
    }
  }, [navigate]); // 'navigate' es una dependencia

  // 6. Función de LOGOUT
  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('user');
    navigate('/login');
  }, [navigate]); // 'navigate' es una dependencia

  // 7. El "valor" que compartiremos con toda la app
  const value = {
    user,
    token: user?.accessToken,
    isAuth: !!user, // Booleano (true si hay usuario)
    login,
    logout,
  };

  // 8. Devolvemos el "Proveedor"
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
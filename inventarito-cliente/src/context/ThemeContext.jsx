// Contenido para: inventarito-cliente/src/context/ThemeContext.jsx

import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';

// Mirar si el usuario PREFIERE modo oscuro en su S.O.
const prefersDarkMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
// Mirar si guardamos una preferencia en localStorage
const storedTheme = localStorage.getItem('theme');

// Decidir el tema inicial
const getInitialTheme = () => {
  if (storedTheme) return storedTheme; // Prioridad 1: Lo guardado
  return 'light'; // Por defecto, modo claro
};

// --- Creación del Contexto ---
const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  // Cada vez que 'theme' cambie, actualizamos el <html> y localStorage
  useEffect(() => {
    // Esta es la "magia" de Bootstrap 5. 
    // Solo cambiando este atributo, Bootstrap cambia todos los colores.
    document.documentElement.setAttribute('data-bs-theme', theme);
    
    // Guardamos la preferencia
    localStorage.setItem('theme', theme);
  }, [theme]);

  // La función para cambiar el tema
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  // 'useMemo' evita que el valor se recalcule en cada render
  const value = useMemo(() => ({
    theme,
    toggleTheme,
  }), [theme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// El "hook" fácil para usar el contexto
export const useTheme = () => {
  return useContext(ThemeContext);
};
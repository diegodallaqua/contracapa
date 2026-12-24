import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { routes } from './app/routes';
import { AuthProvider } from './modules/auth/auth-provider';
import './styles/index.css';

const root = document.getElementById('root');
if (!root) throw new Error('index.html must have the #root element.');

createRoot(root).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={createBrowserRouter(routes)} />
    </AuthProvider>
  </StrictMode>,
);

import { Navigate, type RouteObject } from 'react-router';
import { AuthPage } from '@/modules/auth/auth-page';
import { RequireAuth, RequireGuest } from '@/modules/auth/route-guards';
import { ShelfPage } from '@/modules/readings/shelf-page';
import { AppLayout } from './app-layout';
import { CrashPage, NotFoundPage } from './message-pages';
import { RootLayout } from './root-layout';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <CrashPage />,
    children: [
      { path: '/', element: <Navigate to="/estante" replace /> },
      { element: <RequireGuest />, children: [{ path: 'entrar', element: <AuthPage /> }] },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [{ path: 'estante', element: <ShelfPage /> }],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

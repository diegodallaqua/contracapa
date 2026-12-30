import { Navigate, type RouteObject } from 'react-router';
import { AuthPage } from '@/modules/auth/auth-page';
import { RequireAdmin, RequireAuth, RequireGuest } from '@/modules/auth/route-guards';
import { AccountPage } from '@/modules/account/account-page';
import { BooksAdminPage } from '@/modules/admin/books-admin-page';
import { CommentsAdminPage } from '@/modules/admin/comments-admin-page';
import { UsersAdminPage } from '@/modules/admin/users-admin-page';
import { AddBookPage } from '@/modules/books/add-book-page';
import { LandingPage } from '@/modules/landing/landing-page';
import { ReadingPage } from '@/modules/readings/reading-page';
import { ShelfPage } from '@/modules/readings/shelf-page';
import { StoryPage } from '@/modules/story/story-page';
import { AppLayout } from './app-layout';
import { CrashPage, NotFoundPage } from './message-pages';
import { RootLayout } from './root-layout';

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <CrashPage />,
    children: [
      {
        element: <RequireGuest />,
        children: [
          { path: '/', element: <LandingPage /> },
          { path: 'entrar', element: <AuthPage /> },
        ],
      },
      { path: 'historia', element: <StoryPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: 'estante', element: <ShelfPage /> },
              { path: 'adicionar-livro', element: <AddBookPage /> },
              { path: 'conta', element: <AccountPage /> },
              {
                path: 'painel',
                element: <RequireAdmin />,
                children: [
                  { index: true, element: <Navigate to="livros" replace /> },
                  { path: 'livros', element: <BooksAdminPage /> },
                  { path: 'comentarios', element: <CommentsAdminPage /> },
                  { path: 'usuarios', element: <UsersAdminPage /> },
                ],
              },
            ],
          },
          { path: 'estante/:readingId', element: <ReadingPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

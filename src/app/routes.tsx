import type { RouteObject } from 'react-router';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { RequireRole, SignedOutOnly } from '@/features/auth/guards';
import { JoinPage } from '@/features/auth/JoinPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage';
import { TodayPage } from '@/features/client/TodayPage';
import { CoachHomePage } from '@/features/coach/CoachHomePage';
import { AppLayout } from './AppLayout';
import { CrashPage, NotFoundPage } from './errorPages';

export const routes: RouteObject[] = [
  {
    errorElement: <CrashPage />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            element: <SignedOutOnly />,
            children: [
              { path: 'login', element: <LoginPage /> },
              { path: 'forgot-password', element: <ForgotPasswordPage /> },
            ],
          },
          { path: 'join/:code', element: <JoinPage /> },
          { path: 'reset-password', element: <ResetPasswordPage /> },
        ],
      },
      {
        element: <RequireRole role="client" />,
        children: [{ element: <AppLayout />, children: [{ index: true, element: <TodayPage /> }] }],
      },
      {
        path: 'coach',
        element: <RequireRole role="coach" />,
        children: [
          { element: <AppLayout />, children: [{ index: true, element: <CoachHomePage /> }] },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

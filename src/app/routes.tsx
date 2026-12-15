import { Navigate, type RouteObject } from 'react-router';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { RequireRole, SignedOutOnly } from '@/features/auth/guards';
import { JoinPage } from '@/features/auth/JoinPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage';
import { TodayPage } from '@/features/client/TodayPage';
import { ClientsPage } from '@/features/clients/ClientsPage';
import { ExercisesPage } from '@/features/exercises/ExercisesPage';
import { PlanPage } from '@/features/plans/PlanPage';
import { AppLayout, type NavItem } from './AppLayout';
import { CrashPage, NotFoundPage } from './errorPages';

const COACH_NAV: NavItem[] = [
  { to: '/coach/clients', label: 'nav.clients', icon: 'people' },
  { to: '/coach/exercises', label: 'nav.exercises', icon: 'dumbbell' },
];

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
          {
            element: <AppLayout nav={COACH_NAV} />,
            children: [
              { index: true, element: <Navigate to="clients" replace /> },
              { path: 'clients', element: <ClientsPage /> },
              { path: 'clients/:clientId', element: <PlanPage /> },
              { path: 'exercises', element: <ExercisesPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

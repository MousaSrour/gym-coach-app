import { Navigate, type RouteObject } from 'react-router';
import { AdminClientsPage } from '@/features/admin/AdminClientsPage';
import { AdminCoachesPage } from '@/features/admin/AdminCoachesPage';
import { OverviewPage } from '@/features/admin/OverviewPage';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { CoachSignUpPage } from '@/features/auth/CoachSignUpPage';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { RequireRole, SignedOutOnly } from '@/features/auth/guards';
import { JoinPage } from '@/features/auth/JoinPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage';
import { DayPage } from '@/features/client/DayPage';
import { ExercisePage } from '@/features/client/ExercisePage';
import { TodayPage } from '@/features/client/TodayPage';
import { WeekPage } from '@/features/client/WeekPage';
import { ClientLayout } from '@/features/clients/ClientLayout';
import { ClientsPage } from '@/features/clients/ClientsPage';
import { ClientDetailsPage } from '@/features/details/ClientDetailsPage';
import { EditDetailsPage } from '@/features/details/EditDetailsPage';
import { MyDetailsPage } from '@/features/details/MyDetailsPage';
import { RequireDetails } from '@/features/details/RequireDetails';
import { WelcomePage } from '@/features/details/WelcomePage';
import { ExercisesPage } from '@/features/exercises/ExercisesPage';
import { HistoryPage } from '@/features/logs/HistoryPage';
import { PlanPage } from '@/features/plans/PlanPage';
import { AppLayout, type NavItem } from './AppLayout';
import { CrashPage, NotFoundPage } from './errorPages';

const CLIENT_NAV: NavItem[] = [
  { to: '/', label: 'nav.today', icon: 'clock', end: true },
  { to: '/week', label: 'nav.week', icon: 'calendar' },
  { to: '/details', label: 'nav.details', icon: 'person' },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'nav.overview', icon: 'chart', end: true },
  { to: '/admin/coaches', label: 'nav.coaches', icon: 'whistle' },
  { to: '/admin/clients', label: 'nav.clients', icon: 'people' },
];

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
              { path: 'coach-signup', element: <CoachSignUpPage /> },
            ],
          },
          { path: 'join/:code', element: <JoinPage /> },
          { path: 'reset-password', element: <ResetPasswordPage /> },
        ],
      },
      {
        element: <RequireRole role="client" />,
        children: [
          { element: <AppLayout />, children: [{ path: 'welcome', element: <WelcomePage /> }] },
          {
            element: <AppLayout nav={CLIENT_NAV} />,
            children: [
              {
                element: <RequireDetails />,
                children: [
                  { index: true, element: <TodayPage /> },
                  { path: 'week', element: <WeekPage /> },
                  { path: 'day/:date', element: <DayPage /> },
                  { path: 'day/:date/exercise/:itemId', element: <ExercisePage /> },
                  { path: 'details', element: <MyDetailsPage /> },
                  { path: 'details/edit', element: <EditDetailsPage /> },
                ],
              },
            ],
          },
        ],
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
              {
                path: 'clients/:clientId',
                element: <ClientLayout />,
                children: [
                  { index: true, element: <PlanPage /> },
                  { path: 'history', element: <HistoryPage /> },
                  { path: 'details', element: <ClientDetailsPage /> },
                ],
              },
              { path: 'exercises', element: <ExercisesPage /> },
            ],
          },
        ],
      },
      {
        path: 'admin',
        element: <RequireRole role="admin" />,
        children: [
          {
            element: <AppLayout nav={ADMIN_NAV} />,
            children: [
              { index: true, element: <OverviewPage /> },
              { path: 'coaches', element: <AdminCoachesPage /> },
              { path: 'clients', element: <AdminClientsPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

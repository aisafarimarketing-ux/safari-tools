import { Navigate, RouteObject } from 'react-router-dom';
import { lazy } from 'react';
import useful from './useful.json';

const FreeTools = lazy(() => import('../pages/free-tools'));
const Papers = lazy(() => import('../pages/papers'));
const MyPapers = lazy(() => import('../pages/my-papers'));
const MyCompany = lazy(() => import('../pages/my-company'));

// The real domain also sends these on before the page loads (edge/front.js). This covers links inside the app.
const moved = Object.entries(useful.moved).map(([from, to]) => ({ path: '/' + from, element: <Navigate to={'/' + to} replace /> }));

const routes: RouteObject[] = [
  { path: '/tools', element: <FreeTools /> },
  { path: '/papers', element: <Papers /> },
  { path: '/my-papers', element: <MyPapers /> },
  { path: '/my-company', element: <MyCompany /> },
  ...moved,
  { path: '*', element: <Navigate to="/tools" replace /> }
];

export default routes;

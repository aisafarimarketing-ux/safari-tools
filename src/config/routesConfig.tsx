import { Navigate, RouteObject } from 'react-router-dom';
import { lazy } from 'react';

const Home = lazy(() => import('../pages/home'));
const ToolsByCategory = lazy(() => import('../pages/tools-by-category'));
const JobPage = lazy(() => import('../pages/job'));

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/tools',
    element: <ToolsByCategory />
  },
  {
    path: '/categories/:categoryName',
    element: <ToolsByCategory />
  },
  {
    path: '/jobs/:jobId',
    element: <JobPage />
  },
  {
    path: '*',
    element: <Navigate to="404" />
  }
];

export default routes;

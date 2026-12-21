import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'whiteboard',
  icon: 'tabler:pencil',
  keywords: [
    'draw',
    'sketch',
    'whiteboard',
    'diagram',
    'route',
    'map',
    'plan',
    'excalidraw',
    'board'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:whiteboard.title',
    description: 'desk:whiteboard.description',
    shortDescription: 'desk:whiteboard.shortDescription',
    userTypes: ['generalUsers']
  }
});

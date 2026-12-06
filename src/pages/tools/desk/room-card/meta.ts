import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'room-card',
  icon: 'tabler:cards',
  keywords: [
    'room',
    'tent',
    'card',
    'towels',
    'coffee',
    'laundry',
    'notice',
    'camp',
    'lodge',
    'sign',
    'print'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:roomCard.title',
    description: 'desk:roomCard.description',
    shortDescription: 'desk:roomCard.shortDescription',
    userTypes: ['generalUsers']
  }
});

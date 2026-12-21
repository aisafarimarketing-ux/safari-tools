import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'rooming-list',
  icon: 'tabler:bed',
  keywords: [
    'rooming',
    'list',
    'rooms',
    'guests',
    'camp',
    'lodge',
    'reservation',
    'group'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:roomingList.title',
    description: 'desk:roomingList.description',
    shortDescription: 'desk:roomingList.shortDescription',
    userTypes: ['generalUsers']
  }
});

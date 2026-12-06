import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'nights-and-ages',
  icon: 'tabler:moon-stars',
  keywords: [
    'nights',
    'dates',
    'child',
    'age',
    'children',
    'rate',
    'days',
    'stay',
    'arrival'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:nightsAges.title',
    description: 'desk:nightsAges.description',
    shortDescription: 'desk:nightsAges.shortDescription',
    userTypes: ['generalUsers']
  }
});

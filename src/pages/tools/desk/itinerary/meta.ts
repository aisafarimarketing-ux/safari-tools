import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'itinerary',
  icon: 'tabler:route',
  keywords: ['itinerary', 'day by day', 'trip'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:itinerary.title',
    description: 'desk:itinerary.description',
    shortDescription: 'desk:itinerary.shortDescription',
    userTypes: ['generalUsers']
  }
});

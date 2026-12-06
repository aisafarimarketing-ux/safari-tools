import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'pickup-sign',
  icon: 'tabler:plane-arrival',
  keywords: [
    'airport',
    'pickup',
    'sign',
    'welcome',
    'arrival',
    'driver',
    'name',
    'board',
    'transfer'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:pickupSign.title',
    description: 'desk:pickupSign.description',
    shortDescription: 'desk:pickupSign.shortDescription',
    userTypes: ['generalUsers']
  }
});

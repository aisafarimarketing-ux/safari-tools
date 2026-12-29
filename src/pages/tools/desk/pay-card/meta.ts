import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'pay-card',
  icon: 'tabler:building-bank',
  keywords: ['bank', 'payment', 'mobile money'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:payCard.title',
    description: 'desk:payCard.description',
    shortDescription: 'desk:payCard.shortDescription',
    userTypes: ['generalUsers']
  }
});

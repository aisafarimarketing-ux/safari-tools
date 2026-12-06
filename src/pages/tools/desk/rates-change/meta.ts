import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'rates-change',
  icon: 'tabler:trending-up',
  keywords: [
    'rates',
    'increase',
    'raise',
    'lower',
    'percent',
    'rate',
    'sheet',
    'prices',
    'next',
    'season',
    'round'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:ratesChange.title',
    description: 'desk:ratesChange.description',
    shortDescription: 'desk:ratesChange.shortDescription',
    userTypes: ['generalUsers']
  }
});

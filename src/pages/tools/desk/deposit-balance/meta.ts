import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'deposit-balance',
  icon: 'tabler:cash',
  keywords: [
    'deposit',
    'balance',
    'payment',
    'paid',
    'owing',
    'outstanding',
    'due',
    'remaining'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:depositBalance.title',
    description: 'desk:depositBalance.description',
    shortDescription: 'desk:depositBalance.shortDescription',
    userTypes: ['generalUsers']
  }
});

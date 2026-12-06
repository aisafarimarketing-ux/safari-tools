import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'currency',
  icon: 'tabler:currency-dollar',
  keywords: [
    'currency',
    'dollar',
    'shilling',
    'shillings',
    'kes',
    'tzs',
    'usd',
    'euro',
    'pound',
    'exchange',
    'rate',
    'convert'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:currency.title',
    description: 'desk:currency.description',
    shortDescription: 'desk:currency.shortDescription',
    userTypes: ['generalUsers']
  }
});

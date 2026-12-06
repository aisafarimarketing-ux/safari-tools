import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'quote-margin',
  icon: 'tabler:calculator',
  keywords: [
    'quote',
    'margin',
    'markup',
    'commission',
    'price',
    'profit',
    'per',
    'person',
    'cost',
    'agent'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:quoteMargin.title',
    description: 'desk:quoteMargin.description',
    shortDescription: 'desk:quoteMargin.shortDescription',
    userTypes: ['generalUsers']
  }
});

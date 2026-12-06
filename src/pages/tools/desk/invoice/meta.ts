import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'invoice',
  icon: 'tabler:file-invoice',
  keywords: [
    'invoice',
    'proforma',
    'receipt',
    'bill',
    'payment',
    'deposit',
    'pdf'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:invoice.title',
    description: 'desk:invoice.description',
    shortDescription: 'desk:invoice.shortDescription',
    userTypes: ['generalUsers']
  }
});

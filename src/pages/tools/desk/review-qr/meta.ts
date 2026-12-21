import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'review-qr',
  icon: 'tabler:star',
  keywords: [
    'review',
    'reviews',
    'tripadvisor',
    'google',
    'safaribookings',
    'qr',
    'feedback',
    'rating'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:reviewQr.title',
    description: 'desk:reviewQr.description',
    shortDescription: 'desk:reviewQr.shortDescription',
    userTypes: ['generalUsers']
  }
});

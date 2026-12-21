import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'world-clock',
  icon: 'tabler:world',
  keywords: [
    'time',
    'zone',
    'clock',
    'guest',
    'london',
    'new',
    'york',
    'call',
    'meeting'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:worldClock.title',
    description: 'desk:worldClock.description',
    shortDescription: 'desk:worldClock.shortDescription',
    userTypes: ['generalUsers']
  }
});

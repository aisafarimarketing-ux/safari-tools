import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'cut-out',
  icon: 'tabler:background',
  keywords: ['background', 'remove', 'cut out', 'logo'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:cutOut.title',
    description: 'desk:cutOut.description',
    shortDescription: 'desk:cutOut.shortDescription',
    userTypes: ['generalUsers']
  }
});

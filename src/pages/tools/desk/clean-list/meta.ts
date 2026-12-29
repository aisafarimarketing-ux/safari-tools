import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'clean-list',
  icon: 'tabler:list-check',
  keywords: ['contacts', 'duplicates', 'emails', 'sort'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:cleanList.title',
    description: 'desk:cleanList.description',
    shortDescription: 'desk:cleanList.shortDescription',
    userTypes: ['generalUsers']
  }
});

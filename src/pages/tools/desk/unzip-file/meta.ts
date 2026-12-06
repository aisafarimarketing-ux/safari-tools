import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'unzip-file',
  icon: 'tabler:folder-open',
  keywords: ['unzip', 'extract', 'open', 'zip', 'archive', 'rar'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:unzip.title',
    description: 'desk:unzip.description',
    shortDescription: 'desk:unzip.shortDescription',
    userTypes: ['generalUsers']
  }
});

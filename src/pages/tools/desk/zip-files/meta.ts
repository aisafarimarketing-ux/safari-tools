import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'zip-files',
  icon: 'tabler:file-zip',
  keywords: [
    'zip',
    'compress',
    'folder',
    'attach',
    'email',
    'files',
    'archive',
    'bundle'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:zip.title',
    description: 'desk:zip.description',
    shortDescription: 'desk:zip.shortDescription',
    userTypes: ['generalUsers']
  }
});

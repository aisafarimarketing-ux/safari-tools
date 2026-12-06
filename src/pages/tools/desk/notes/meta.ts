import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'notes',
  icon: 'tabler:note',
  keywords: [
    'notes',
    'notepad',
    'sticky',
    'stickies',
    'memo',
    'todo',
    'reminder',
    'write'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:notes.title',
    description: 'desk:notes.description',
    shortDescription: 'desk:notes.shortDescription',
    userTypes: ['generalUsers']
  }
});

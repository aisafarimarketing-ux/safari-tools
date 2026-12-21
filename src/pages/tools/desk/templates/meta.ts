import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'templates',
  icon: 'tabler:clipboard-check',
  keywords: [
    'waiver',
    'indemnity',
    'checklist',
    'form',
    'template',
    'terms',
    'conditions',
    'incident',
    'safety',
    'briefing',
    'packing',
    'vehicle',
    'word',
    'document',
    'docx'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:templates.title',
    description: 'desk:templates.description',
    shortDescription: 'desk:templates.shortDescription',
    userTypes: ['generalUsers']
  }
});

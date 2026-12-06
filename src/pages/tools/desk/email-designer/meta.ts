import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'email-designer',
  icon: 'tabler:mail-star',
  keywords: [
    'email',
    'newsletter',
    'html',
    'mailing',
    'campaign',
    'design',
    'template',
    'announcement'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:emailDesigner.title',
    description: 'desk:emailDesigner.description',
    shortDescription: 'desk:emailDesigner.shortDescription',
    userTypes: ['generalUsers']
  }
});

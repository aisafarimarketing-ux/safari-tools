import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'email-signature',
  icon: 'tabler:signature',
  keywords: [
    'email',
    'signature',
    'sign',
    'off',
    'footer',
    'gmail',
    'outlook',
    'contact'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:emailSignature.title',
    description: 'desk:emailSignature.description',
    shortDescription: 'desk:emailSignature.shortDescription',
    userTypes: ['generalUsers']
  }
});

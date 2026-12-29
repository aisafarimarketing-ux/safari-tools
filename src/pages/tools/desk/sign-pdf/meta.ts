import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'sign-pdf',
  icon: 'tabler:writing-sign',
  keywords: ['sign', 'contract', 'agreement'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:signPdf.title',
    description: 'desk:signPdf.description',
    shortDescription: 'desk:signPdf.shortDescription',
    userTypes: ['generalUsers']
  }
});

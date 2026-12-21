import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'pdf-watermark',
  icon: 'tabler:droplet',
  keywords: [
    'pdf',
    'watermark',
    'confidential',
    'stamp',
    'draft',
    'trade',
    'rates',
    'mark'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:pdfWatermark.title',
    description: 'desk:pdfWatermark.description',
    shortDescription: 'desk:pdfWatermark.shortDescription',
    userTypes: ['generalUsers']
  }
});

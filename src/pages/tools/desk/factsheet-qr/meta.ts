import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'factsheet-qr',
  icon: 'tabler:qrcode',
  keywords: [
    'fact',
    'sheet',
    'factsheet',
    'qr',
    'menu',
    'rates',
    'brochure',
    'link',
    'scan',
    'code'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:factsheetQr.title',
    description: 'desk:factsheetQr.description',
    shortDescription: 'desk:factsheetQr.shortDescription',
    userTypes: ['generalUsers']
  }
});

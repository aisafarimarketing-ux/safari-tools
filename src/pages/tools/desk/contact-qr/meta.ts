import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'contact-qr',
  icon: 'tabler:id-badge-2',
  keywords: [
    'vcard',
    'business',
    'card',
    'qr',
    'contact',
    'fair',
    'save',
    'phone'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:contactQr.title',
    description: 'desk:contactQr.description',
    shortDescription: 'desk:contactQr.shortDescription',
    userTypes: ['generalUsers']
  }
});

import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'wifi-qr',
  icon: 'tabler:wifi',
  keywords: [
    'wifi',
    'wi-fi',
    'qr',
    'guest',
    'camp',
    'lodge',
    'password',
    'network',
    'internet'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:wifiQr.title',
    description: 'desk:wifiQr.description',
    shortDescription: 'desk:wifiQr.shortDescription',
    userTypes: ['generalUsers']
  }
});

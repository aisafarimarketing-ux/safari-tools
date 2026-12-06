import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'card-scanner',
  icon: 'tabler:scan',
  keywords: [
    'business',
    'card',
    'scan',
    'scanner',
    'contact',
    'fair',
    'photo',
    'read',
    'ocr',
    'vcard'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:cardScanner.title',
    description: 'desk:cardScanner.description',
    shortDescription: 'desk:cardScanner.shortDescription',
    userTypes: ['generalUsers']
  }
});

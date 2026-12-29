import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'digital-card',
  icon: 'tabler:device-mobile',
  keywords: ['digital card', 'business card', 'vcard', 'contact', 'link'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:digitalCard.title',
    description: 'desk:digitalCard.description',
    shortDescription: 'desk:digitalCard.shortDescription',
    userTypes: ['generalUsers']
  }
});

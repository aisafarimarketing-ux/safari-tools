import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'whatsapp-link',
  icon: 'tabler:brand-whatsapp',
  keywords: ['whatsapp', 'link', 'chat', 'click', 'message', 'qr', 'wa.me'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:whatsappLink.title',
    description: 'desk:whatsappLink.description',
    shortDescription: 'desk:whatsappLink.shortDescription',
    userTypes: ['generalUsers']
  }
});

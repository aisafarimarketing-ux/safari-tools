import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'whatsapp-messages',
  icon: 'tabler:message-2-share',
  keywords: ['whatsapp', 'message', 'reminder'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:whatsappMessages.title',
    description: 'desk:whatsappMessages.description',
    shortDescription: 'desk:whatsappMessages.shortDescription',
    userTypes: ['generalUsers']
  }
});

import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'signature-stamp',
  icon: 'tabler:signature',
  keywords: ['signature', 'stamp', 'sign', 'seal'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:signatureStamp.title',
    description: 'desk:signatureStamp.description',
    shortDescription: 'desk:signatureStamp.shortDescription',
    userTypes: ['generalUsers']
  }
});

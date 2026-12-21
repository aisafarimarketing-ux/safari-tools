import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'social-sizes',
  icon: 'tabler:photo-share',
  keywords: [
    'instagram',
    'facebook',
    'linkedin',
    'youtube',
    'whatsapp',
    'status',
    'story',
    'post',
    'size',
    'resize',
    'social',
    'cover',
    'thumbnail'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:socialSizes.title',
    description: 'desk:socialSizes.description',
    shortDescription: 'desk:socialSizes.shortDescription',
    userTypes: ['generalUsers']
  }
});

import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'photo-circle-square',
  icon: 'tabler:circle-square',
  keywords: [
    'circle',
    'square',
    'round',
    'profile',
    'picture',
    'logo',
    'cover',
    'crop',
    'avatar'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:photoShape.title',
    description: 'desk:photoShape.description',
    shortDescription: 'desk:photoShape.shortDescription',
    userTypes: ['generalUsers']
  }
});

import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'poster',
  icon: 'tabler:typography',
  keywords: [
    'poster',
    'post',
    'design',
    'font',
    'fonts',
    'google',
    'text',
    'image',
    'flyer',
    'banner',
    'canva',
    'graphic'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:poster.title',
    description: 'desk:poster.description',
    shortDescription: 'desk:poster.shortDescription',
    userTypes: ['generalUsers']
  }
});

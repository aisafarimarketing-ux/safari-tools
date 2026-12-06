import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'flip-book',
  icon: 'tabler:book-2',
  keywords: [
    'brochure',
    'magazine',
    'flip',
    'book',
    'flipbook',
    'catalogue',
    'profile',
    'page',
    'turn'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:flipBook.title',
    description: 'desk:flipBook.description',
    shortDescription: 'desk:flipBook.shortDescription',
    userTypes: ['generalUsers']
  }
});

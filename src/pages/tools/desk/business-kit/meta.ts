import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'business-kit',
  icon: 'tabler:briefcase-2',
  keywords: [
    'kit',
    'brand',
    'business',
    'starter',
    'logo',
    'letterhead',
    'card',
    'company',
    'profile',
    'new'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:businessKit.title',
    description: 'desk:businessKit.description',
    shortDescription: 'desk:businessKit.shortDescription',
    userTypes: ['generalUsers']
  }
});

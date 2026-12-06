import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'photo-location',
  icon: 'tabler:map-pin-off',
  keywords: [
    'location',
    'gps',
    'exif',
    'metadata',
    'privacy',
    'rhino',
    'poaching',
    'remove',
    'strip',
    'geotag'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:photoLocation.title',
    description: 'desk:photoLocation.description',
    shortDescription: 'desk:photoLocation.shortDescription',
    userTypes: ['generalUsers']
  }
});

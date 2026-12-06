import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'guest-units',
  icon: 'tabler:ruler-measure',
  keywords: [
    'km',
    'miles',
    'celsius',
    'fahrenheit',
    'kg',
    'pounds',
    'lb',
    'feet',
    'metres',
    'gallons',
    'litres',
    'convert',
    'units',
    'luggage'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:guestUnits.title',
    description: 'desk:guestUnits.description',
    shortDescription: 'desk:guestUnits.shortDescription',
    userTypes: ['generalUsers']
  }
});

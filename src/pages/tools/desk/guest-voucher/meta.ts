import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'guest-voucher',
  icon: 'tabler:ticket',
  keywords: [
    'voucher',
    'service',
    'booking',
    'confirmation',
    'camp',
    'supplier',
    'guest'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:guestVoucher.title',
    description: 'desk:guestVoucher.description',
    shortDescription: 'desk:guestVoucher.shortDescription',
    userTypes: ['generalUsers']
  }
});

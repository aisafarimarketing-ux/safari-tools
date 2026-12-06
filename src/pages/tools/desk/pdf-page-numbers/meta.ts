import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'pdf-page-numbers',
  icon: 'tabler:list-numbers',
  keywords: ['pdf', 'page', 'numbers', 'number', 'itinerary', 'paginate'],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:pdfPageNumbers.title',
    description: 'desk:pdfPageNumbers.description',
    shortDescription: 'desk:pdfPageNumbers.shortDescription',
    userTypes: ['generalUsers']
  }
});

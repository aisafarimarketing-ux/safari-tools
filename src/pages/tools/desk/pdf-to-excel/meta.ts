import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'pdf-to-excel',
  icon: 'tabler:table-export',
  keywords: [
    'pdf',
    'excel',
    'xlsx',
    'spreadsheet',
    'table',
    'rate',
    'sheet',
    'rates',
    'extract',
    'convert'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:pdfToExcel.title',
    description: 'desk:pdfToExcel.description',
    shortDescription: 'desk:pdfToExcel.shortDescription',
    userTypes: ['generalUsers']
  }
});

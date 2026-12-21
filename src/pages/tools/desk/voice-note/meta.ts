import { defineTool } from '@tools/defineTool';
import { lazy } from 'react';

export const tool = defineTool('desk', {
  path: 'voice-note',
  icon: 'tabler:microphone',
  keywords: [
    'voice',
    'record',
    'recorder',
    'audio',
    'memo',
    'call',
    'note',
    'microphone'
  ],
  component: lazy(() => import('./index')),
  i18n: {
    name: 'desk:voiceNote.title',
    description: 'desk:voiceNote.description',
    shortDescription: 'desk:voiceNote.shortDescription',
    userTypes: ['generalUsers']
  }
});

import { tool as zip } from './zip-files/meta';
import { tool as unzip } from './unzip-file/meta';
import { tool as photoShape } from './photo-circle-square/meta';
import { tool as contactQr } from './contact-qr/meta';
import { tool as whatsappLink } from './whatsapp-link/meta';
import { tool as quoteMargin } from './quote-margin/meta';
import { tool as nightsAges } from './nights-and-ages/meta';
import { tool as worldClock } from './world-clock/meta';
import { tool as socialSizes } from './social-sizes/meta';
import { tool as invoice } from './invoice/meta';
import { tool as pdfPageNumbers } from './pdf-page-numbers/meta';
import { tool as currency } from './currency/meta';

// Order = the order an operator meets them on the Safari desk page.
export const deskTools = [
  zip,
  unzip,
  photoShape,
  contactQr,
  whatsappLink,
  quoteMargin,
  nightsAges,
  worldClock,
  socialSizes,
  invoice,
  pdfPageNumbers,
  currency
];

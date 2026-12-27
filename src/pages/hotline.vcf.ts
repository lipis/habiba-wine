import { readFile } from 'node:fs/promises';
import * as site from '../data/site';

/** Lines of at most 75 characters, as contact cards want them. */
const fold = (line: string) => line.replace(/.{74}(?=.)/g, '$&\r\n ');

/** The contact, with the dancers as its picture. */
export const GET = async () => {
  const picture = await readFile('src/assets/contact.jpg', 'base64');
  const card = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:;${site.name};;;`,
    `FN:${site.name}`,
    `ORG:${site.name}`,
    `TEL;TYPE=CELL:+${site.phone}`,
    `URL:https://www.instagram.com/${site.instagram}/`,
    `PHOTO;ENCODING=b;TYPE=JPEG:${picture}`,
    'END:VCARD',
    '',
  ];
  return new Response(card.map(fold).join('\r\n'), {
    headers: { 'Content-Type': 'text/vcard; charset=utf-8' },
  });
};

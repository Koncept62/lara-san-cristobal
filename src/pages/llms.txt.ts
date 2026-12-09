import type { APIRoute } from 'astro';
import { getLocalizedPropertyForSale, getLocalizedPropertyForRent, getLocalizedLand } from '../lib/listings';
import { getLocalizedNotes } from '../lib/notes';

// llms.txt is generated at build time from the content collections, so every
// listing Lara publishes through Decap appears here after the next deploy.
// The sitemap is generated the same way by @astrojs/sitemap (astro.config.mjs).
// Sold listings are left out of the listing sections; their pages stay live.

const SITE = 'https://larasancristobal.com';

const clean = (s?: string) => (s ?? '').replace(/\s+/g, ' ').trim();
const clip = (s: string, n = 220) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
const url = (path: string) => `${SITE}${path}`;

const intro = `# Lara San Cristóbal

> Real estate agency based in San Cristóbal de las Casas, Chiapas, Mexico. We specialise in property for sale, property for rent, land for sale, and off-grid builds in and around San Cristóbal. Founded and run by Lara, who has lived here since 2021 and has 25 years of international real estate experience. We also offer interior design services and sell handmade furniture through our sister brand, Humberto y Lara. The site is bilingual: English and Spanish.
`;

const mainEn = [
  ['Home', '/', 'Overview of all services: properties, land, off-grid builds, interiors, and the town.'],
  ['Property for Sale', '/property-for-sale/', 'Houses and residential properties currently for sale in San Cristóbal de las Casas and surrounding areas.'],
  ['Property for Rent', '/property-for-rent/', 'Residential properties available for monthly and long-stay rental.'],
  ['Land for Sale', '/land-for-sale/', 'Plots and rural land for sale, from 1,000 m² residential plots to larger rural parcels with forest and mountain views.'],
  ['Off Grid Builds', '/off-grid-builds/', 'Design-and-build service for off-grid homes, including solar energy, deep-well water, permaculture, and construction oversight.'],
  ['Interior Design & Furniture', '/interior-design/', 'Full interior design service for new properties, plus handmade furniture and home décor via Humberto y Lara.'],
  ['San Cristóbal', '/san-cristobal/', 'Guide to the city: neighbourhoods, lifestyle, and the investment case for buying here.'],
  ['Notes', '/notes/', 'Articles on buying in Mexico, restoring property, off-grid living, and life in San Cristóbal.'],
  ['About Us', '/about/', "Lara's background, the team (architects, lawyers, notaries, valuers), and how we work."],
  ['Privacy Policy', '/privacy-policy/', 'Data protection information under GDPR and Mexican LFPDPPP (ARCO rights).'],
];

const mainEs = [
  ['Inicio', '/index-es/', 'Página principal en español.'],
  ['Propiedades en venta', '/property-for-sale-es/', 'Casas y propiedades residenciales en venta.'],
  ['Propiedades en alquiler', '/property-for-rent-es/', 'Propiedades disponibles para alquiler mensual y larga estancia.'],
  ['Terrenos en venta', '/land-for-sale-es/', 'Predios y terrenos rurales en venta.'],
  ['Construcción off grid', '/off-grid-builds-es/', 'Servicio de diseño y construcción de casas off grid.'],
  ['Diseño de interiores', '/interior-design-es/', 'Servicio de diseño de interiores y mobiliario artesanal Humberto y Lara.'],
  ['San Cristóbal', '/san-cristobal-es/', 'Guía de la ciudad y el mercado inmobiliario.'],
  ['Notas', '/notes-es/', 'Artículos sobre comprar en México, restaurar propiedades y vida off grid.'],
  ['Sobre nosotros', '/about-es/', 'Información sobre Lara y el equipo.'],
  ['Aviso de Privacidad', '/privacy-policy-es/', 'Información sobre protección de datos bajo la LFPDPPP (derechos ARCO) y el RGPD.'],
];

const pageList = (rows: string[][]) => rows.map(([t, p, d]) => `- [${t}](${url(p)}): ${d}`).join('\n');

type Item = {
  slug: string;
  data: {
    propertyName: string;
    location: string;
    inBrief: string;
    status: string;
    priceMxn?: string;
    priceUsd?: string;
    referenceCode?: string;
    bedrooms?: number;
    bathrooms?: number;
    propertySize?: string;
    plotSize?: string;
    landSize?: string;
  };
};

function listingLine(item: Item, base: string, es: boolean) {
  const d = item.data;
  const facts: string[] = [];
  if (d.location) facts.push(clean(d.location));
  const size = d.propertySize || d.landSize;
  if (size) facts.push(clean(size));
  if (d.plotSize) facts.push(`${es ? 'parcela' : 'plot'} ${clean(d.plotSize)}`);
  if (d.bedrooms != null) facts.push(`${d.bedrooms} ${es ? 'hab.' : 'bed'}`);
  if (d.bathrooms != null) facts.push(`${d.bathrooms} ${es ? 'baños' : 'bath'}`);
  const price = [d.priceMxn && `${clean(d.priceMxn)} MXN`, d.priceUsd && `${clean(d.priceUsd)} USD`].filter(Boolean).join(' / ');
  if (price) facts.push(price);
  if (d.referenceCode) facts.push(`${es ? 'ref.' : 'ref'} ${clean(d.referenceCode)}`);
  if (d.status && d.status !== 'Available') facts.push(d.status);
  const summary = clip(clean(d.inBrief));
  return `- [${clean(d.propertyName)}](${url(`${base}/${item.slug}/`)}): ${[facts.join(' · '), summary].filter(Boolean).join('. ')}`;
}

function section(title: string, items: Item[], base: string, es: boolean) {
  const live = items
    .filter((i) => i.data.status !== 'Sold' && clean(i.data.propertyName))
    .sort((a, b) => a.slug.localeCompare(b.slug));
  if (!live.length) return '';
  return `### ${title}\n\n${live.map((i) => listingLine(i, base, es)).join('\n')}\n`;
}

export const GET: APIRoute = async () => {
  const [saleEn, saleEs, rentEn, rentEs, landEn, landEs, notesEn, notesEs] = await Promise.all([
    getLocalizedPropertyForSale('en'),
    getLocalizedPropertyForSale('es'),
    getLocalizedPropertyForRent('en'),
    getLocalizedPropertyForRent('es'),
    getLocalizedLand('en'),
    getLocalizedLand('es'),
    getLocalizedNotes('en'),
    getLocalizedNotes('es'),
  ]);

  const noteList = (notes: Awaited<ReturnType<typeof getLocalizedNotes>>, base: string) =>
    notes
      .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime())
      .map((n) => `- [${clean(n.data.title)}](${url(`${base}/${n.slug}/`)}): ${clip(clean(n.data.blurb), 200)}`)
      .join('\n');

  const parts = [
    intro,
    `## Main pages (English)\n\n${pageList(mainEn)}\n`,
    `## Current listings (English)\n`,
    section('Property for sale', saleEn, '/property-for-sale', false),
    section('Property for rent', rentEn, '/property-for-rent', false),
    section('Land for sale', landEn, '/land', false),
    `## Notes (English)\n\n${noteList(notesEn, '/notes')}\n`,
    `## Páginas principales (Español)\n\n${pageList(mainEs)}\n`,
    `## Propiedades actuales (Español)\n`,
    section('Propiedades en venta', saleEs, '/property-for-sale-es', true),
    section('Propiedades en alquiler', rentEs, '/property-for-rent-es', true),
    section('Terrenos en venta', landEs, '/land-es', true),
    `## Notas (Español)\n\n${noteList(notesEs, '/notes-es')}\n`,
    `## Contact\n\n- Email: info@larasancristobal.com\n- WhatsApp: +52 967 145 8587\n- Address: Los Alcanfores, San Cristóbal de las Casas, Chiapas, Mexico\n- Sitemap: ${url('/sitemap-index.xml')}\n`,
  ];

  return new Response(parts.filter(Boolean).join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

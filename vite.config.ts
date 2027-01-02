import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

interface SeoData {
  site: string;
  image: string;
  pages: Record<string, { title: string; description: string }>;
}
const seo: SeoData = JSON.parse(readFileSync(new URL('./src/lib/seo.json', import.meta.url), 'utf8'));

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${seo.site}/#entreprise`,
  name: '2MeTech SARL',
  alternateName: ['2ME TECH SARL', '2metech'],
  url: seo.site,
  logo: `${seo.site}/logos/logo_couleur.png`,
  email: 'contact@2metechsarl.org',
  telephone: '+237696372245',
  address: { '@type': 'PostalAddress', addressLocality: 'Bafoussam', addressCountry: 'CM' },
  areaServed: 'CM',
  sameAs: [
    'https://www.facebook.com/people/2ME-TECH-SARL/61563510797839/',
    'https://www.linkedin.com/company/2me-tech-sarl',
  ],
};

/** Prix identiques à src/lib/pricing.ts. */
const offer = (lines: number, price: number) => ({
  '@type': 'Offer',
  name: `Kit EnMKit ${lines} lignes`,
  price,
  priceCurrency: 'XAF',
  url: `${seo.site}/enmkit`,
  seller: { '@id': ORGANIZATION['@id'] },
});
const PRODUCT = {
  '@type': 'Product',
  name: 'EnMKit',
  description: seo.pages['/enmkit'].description,
  image: seo.site + seo.image,
  brand: { '@type': 'Brand', name: 'EnMKit' },
  manufacturer: { '@id': ORGANIZATION['@id'] },
  offers: [offer(4, 150_000), offer(7, 190_000)],
};

const head = (path: string) => {
  const { title, description } = seo.pages[path];
  const url = seo.site + path;
  const graph: object[] = [ORGANIZATION];
  if (path === '/') graph.push({ '@type': 'WebSite', name: '2MeTech · EnMKit', url: seo.site, inLanguage: 'fr' });
  if (path === '/' || path === '/enmkit') graph.push(PRODUCT);
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `<title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="author" content="2MeTech SARL" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="fr_FR" />
    <meta property="og:site_name" content="2MeTech" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${seo.site}${seo.image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${seo.site}${seo.image}" />
    <script type="application/ld+json">${ld}</script>`;
};

/** Écrit un fichier HTML par page : Google, WhatsApp et Facebook lisent ainsi le bon titre sans exécuter le site. */
const seoPages = (): Plugin => {
  let outDir = 'dist';
  return {
    name: 'seo-pages',
    configResolved: (config) => {
      outDir = config.build.outDir;
    },
    transformIndexHtml: {
      order: 'post',
      handler: (html, ctx) => (ctx.server ? html.replace('<!--seo-->', head('/')) : html),
    },
    closeBundle: () => {
      let html: string;
      try {
        html = readFileSync(`${outDir}/index.html`, 'utf8');
      } catch {
        return;
      }
      for (const path of Object.keys(seo.pages)) {
        const dir = path === '/' ? outDir : outDir + path;
        mkdirSync(dir, { recursive: true });
        writeFileSync(`${dir}/index.html`, html.replace('<!--seo-->', () => head(path)));
      }
    },
  };
};

export default defineConfig({
  plugins: [react(), seoPages()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          i18n: ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
        },
      },
    },
  },
});

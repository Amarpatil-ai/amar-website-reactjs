import puppeteer from 'puppeteer';
import ejs from 'ejs';
import path from 'path';
import type { ResumeSchema } from '@pm-portfolio/shared';

export interface ResumeProfile {
  fullName?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
  photoUrl?: string | null;
}

// HTML-escape a string value
function h(s: unknown): string {
  if (s == null) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Convert **bold** markdown in bullet text to <strong>, then HTML-escape everything else
function bh(text: unknown): string {
  if (text == null) return '';
  const escaped = h(String(text));
  // Re-open already-escaped bold markers
  return escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

// Resolve the templates directory regardless of whether we're running via tsx
// (source tree) or compiled JS (dist/services/).
const TEMPLATES_DIR = path.resolve(__dirname, '../templates/resume');

const TEMPLATE_KEYS = ['gradient', 'sidebardark', 'minimal', 'executive', 'modern'] as const;
type TemplateKey = typeof TEMPLATE_KEYS[number];

function resolveKey(raw: string): TemplateKey {
  const k = raw.toLowerCase() as TemplateKey;
  return TEMPLATE_KEYS.includes(k) ? k : 'gradient';
}

async function renderResumeHtml(
  content: ResumeSchema,
  templateKey: string,
  profile: ResumeProfile | null
): Promise<string> {
  const key = resolveKey(templateKey);
  const templatePath = path.join(TEMPLATES_DIR, `${key}.ejs`);

  return ejs.renderFile(
    templatePath,
    {
      content,
      profile: profile ?? {},
      h,
      bh,
    },
    {
      async: false,
      rmWhitespace: false,
      cache: false,
    }
  );
}

export const pdfService = {
  async generatePdf(
    content: Record<string, unknown>,
    templateKey: string,
    profile?: ResumeProfile | null
  ): Promise<Buffer> {
    const html = await renderResumeHtml(
      content as unknown as ResumeSchema,
      templateKey,
      profile ?? null
    );

    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--font-render-hinting=none',
        '--disable-lazy-loading',
      ],
    });

    try {
      const page = await browser.newPage();

      await page.setViewport({ width: 896, height: 1200, deviceScaleFactor: 2 });

      await page.setContent(html, { waitUntil: 'networkidle0', timeout: 15000 });

      // Wait for Google Fonts to load
      await page.evaluate(() => {
        if (document.fonts && document.fonts.ready) return document.fonts.ready;
        return Promise.resolve();
      }).catch(() => {});
      await new Promise<void>((r) => setTimeout(r, 300));

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: false,
        margin: { top: '0mm', right: '0mm', bottom: '0mm', left: '0mm' },
        displayHeaderFooter: false,
      });

      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  },
};

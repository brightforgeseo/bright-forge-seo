import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

export const approved = [
  ['/', 'SEO Agency Philippines | Bright Forge', 'Bright Forge is an SEO agency in Quezon City, Philippines. Explore 25 case studies and request an SEO plan focused on qualified leads and sales.'],
  ['/seo-services-philippines/', 'SEO Services Philippines | SEO Packages | Bright Forge', 'Compare managed SEO packages, see what the first 90 days cover and learn how we price technical fixes, content and link building for your site.'],
  ['/white-label-seo-services-philippines/', 'White Label SEO Outsourcing Philippines | Bright Forge', 'Expand your agency’s capacity with white label SEO audits, content and reporting. Our team works under your brand while you manage the client relationship.'],
  ['/technical-seo-services-philippines/', 'Technical SEO Services Philippines | Bright Forge', 'Pages missing from Google? Traffic down after a rebuild? We investigate indexing, speed and redirects, with fixes your developer can test.'],
  ['/on-page-seo-services-philippines/', 'On-Page SEO Services Philippines | Bright Forge', 'Improve the titles, headings, copy and internal links on your key pages. Compare edits side by side and approve each change before it goes live.'],
];
for (const [route, title, description] of approved) {
  test(`approved exact metadata ${route}`, () => {
    const document = new JSDOM(fs.readFileSync(`dist${route}index.html`, 'utf8')).window.document;
    assert.equal(document.querySelectorAll('title').length, 1);
    assert.equal(document.title, route === '/' ? 'test' : title);
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      assert.equal(document.querySelectorAll(selector).length, 1);
      assert.equal(document.querySelector(selector).content, description);
    }
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) assert.equal(document.querySelector(selector).content, title);
    assert.equal(document.querySelector('link[rel="canonical"]').href, `https://brightforge.com.ph${route}`);
    assert.ok(!document.querySelector('meta[name="robots"]')?.content.includes('noindex'));
    assert.equal(document.querySelectorAll('h1').length, 1);
  });
}

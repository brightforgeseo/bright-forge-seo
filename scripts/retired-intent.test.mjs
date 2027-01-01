import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const rows = readFileSync('public/_redirects','utf8').split('\n').map(s => s.trim().split(/\s+/));
const retired = JSON.parse(readFileSync('src/data/retiredBlogSlugs.json','utf8')).articles;
const targets = {
  "australian-local-seo-run-from-the-philippines": "/local-seo-for-google-maps-and-gbp/",
  "how-uk-firms-should-scope-a-philippines-seo-partner": "/blog/outsource-seo-to-the-philippines-vs-hire-in-house/",
  "outsourcing-seo-to-the-philippines-for-australian-businesses": "/blog/outsource-seo-to-the-philippines-vs-hire-in-house/",
  "outsourcing-seo-to-the-philippines-for-uk-businesses": "/blog/outsource-seo-to-the-philippines-vs-hire-in-house/",
  "outsourcing-seo-to-the-philippines-for-us-businesses": "/blog/outsource-seo-to-the-philippines-vs-hire-in-house/",
  "us-ecommerce-brands-using-a-philippines-seo-team": "/ecommerce-seo-services/",
  "seo-agency-davao": "/local-seo-for-google-maps-and-gbp/",
  "seo-for-davao-businesses-without-a-fake-branch": "/local-seo-for-google-maps-and-gbp/"
};
for (const [slug, target] of Object.entries(targets)) {
  test(`Retired ${slug} goes directly to relevant advice`, () => {
    for (const url of [`/blog/${slug}`, `/blog/${slug}/`]) {
      assert.deepEqual(rows.filter(r => r[0] === url), [[url, target, '301']]);
    }
    if (slug in retired) assert.equal(retired[slug], target);
    assert.equal(rows.some(r => r[0] === target && r[1] !== target), false);
  });
}

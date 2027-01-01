---
title: robots.txt Mistakes That Block Google
slug: robots-txt-mistakes-that-block-google
excerpt: The robots.txt mistakes that hide money pages from Googlebot, including sitewide Disallow leftovers, blocked CSS, and using crawl rules as a substitute for noindex.
date: 2026-09-17
updated: 2026-12-14
author: Ben Lowe
tags: [seo, technical-seo]
image: /images/blog/robots-txt-mistakes-that-block-google.webp
metaTitle: robots.txt Mistakes That Block Google
metaDescription: Check for staging rules, blocked CSS and JavaScript, and wildcard errors in robots.txt. Learn when to use noindex and how to test Googlebot access.
---

The robots.txt mistakes that actually block Google are boringly familiar. A `Disallow: /` left over from staging. A wildcard rule that catches money pages. Blocked CSS and JavaScript that Google needs to render the page. Disallow used where someone meant noindex. Fetch the live file on the public host, test your key URLs against it, and look at the "Blocked by robots.txt" report in Search Console.

robots.txt looks like a small text file, so teams treat it like a comment. Googlebot treats it as the first permission check on the host. A leftover Disallow from staging, a wildcard that matches more than you think, or a rule that blocks the CSS Google needs to render the page will do more damage than a missing meta description. We still find these on otherwise expensive rebuilds.

Google Search Central is blunt about what the file is for. It tells crawlers which URLs they may access. It is mainly a way to manage crawl traffic. It is not the mechanism for keeping a page out of Google Search. If you want a URL out of results, you need noindex (and Google has to be allowed to crawl the page to see it), or you need to password-protect or remove the page. Mixing those jobs up is the most expensive robots.txt mistake we see.

## The File Has To Be In The Right Place And Readable

The robots.txt file lives at the host root: https://www.example.com/robots.txt for that host. It does not live in a subdirectory, a CMS folder, or a language folder. A file at /blog/robots.txt does not govern the site. A file that returns 404 means Google sees no crawl rules, which is usually safer than a 200 with Disallow: /. A file that returns 5xx can cause Google to be cautious about crawling. A file that returns HTML because a CDN parked a soft 404 is not a robots file.

Each host is separate. www and non-www, http and https, and staging hosts each have their own robots.txt. Teams copy production to staging, block staging, then push the blocked file to production. Or they unblock production and leave www blocked while canonicals point at www. Check the URL Google actually crawls, not the URL you like.

Comments start with #. That is useful. It is also how a missing newline turns a comment into a broken rule, or a rule into a comment. Keep groups simple: a user-agent line, then allow and disallow lines, then sitemap lines that are absolute URLs. Google documents that it supports user-agent, allow, disallow, and sitemap. It does not treat crawl-delay as a supported instruction. If you need to manage load, do it in the server and in what you link, not with a folklore directive.

## Sitewide Disallow Left On Production

The classic incident is:

```
User-agent: *
Disallow: /
```

That group tells crawlers matching `*` not to crawl the site. Google's own examples use it when you intend to disallow crawling of the entire site, and they note that URLs can still appear in results without a snippet if they are known from other places. For a shop or a lead-gen site, this is an outage. It usually arrives via a staging clone, a security plugin that "locks" the site, or a well-meaning developer who wanted to hide a pre-launch theme.

The recovery is not mysterious. Put the intended production rules live. Request recrawl of money URLs in Search Console. Watch the page indexing report for "Blocked by robots.txt". Rankings do not always snap back the same day, because crawl and recrawl take time, and because the file itself may be cached. The operational fix is a go-live check that fetches /robots.txt on the public host from outside the office network.

Empty Disallow (a user-agent group that disallows nothing) is equivalent to allowing crawl. No robots.txt at all also allows crawl by default. You do not need an Allow: / line to "turn SEO on". You need to avoid a Disallow you did not mean.

## Blocking CSS, JavaScript, And Assets Google Uses To Render

Older advice said to Disallow /wp-includes/ or /static/ to "save crawl budget". Google Search Central's robots introduction says that if blocking resources makes the page harder to understand, do not block them. Rendering a modern page without CSS and JS can make Google see a mobile disaster, hidden navigation, or empty shells.

We still see Disallow rules on /cdn/, /assets/, /_next/, /static/, and query strings that carry the built JS. The page HTML is allowed. The layout is not. Search Console's URL inspection and the rendered screenshot are how you prove it. If the rendered page does not look like the page a user gets, you have a crawl-of-assets problem until proven otherwise.

Allow rules exist to punch holes in a wider Disallow. WordPress often needs admin blocked but admin-ajax allowed. That pattern is specific. Copying it onto a headless stack without checking paths will block the wrong things or allow the wrong things. List the paths your HTML actually references.

## Using robots.txt When You Meant noindex

This is the conceptual error. You have thin search-result pages, cart URLs, thank-you pages, or internal search. You do not want them in Google. Someone adds Disallow: /search and Disallow: /cart.

Google may stop crawling those URLs. It may still list a URL it already knows, with little or no snippet. It will not see a noindex tag on a URL it is not allowed to crawl. Google's robots refresher on page-level controls makes the split explicit: robots.txt is for crawling; meta robots and X-Robots-Tag are for indexing and snippet behavior, and those page-level rules only work if the crawler is allowed to request the URL.

The usual pattern we recommend: allow Googlebot to crawl the thin URL if you need it gone from the index, put noindex on it (meta or header), and keep it out of sitemaps and internal links. Use robots.txt Disallow for infinite spaces that waste crawl and do not need to be indexed because they should not be discovered in volume: combinatorial filtered URLs, infinite calendars, staging parameters you cannot noindex fast enough. Those are crawl-management problems. Money pages never belong on that list.

If you both Disallow and noindex, you have asked Google not to read the noindex. That combination is how "Excluded by noindex" never appears and "Blocked by robots.txt" sits for months while the URL still shows up as a naked link.

## Wildcards, Trailing Slashes, And Rules That Match Too Much

[Google’s robots.txt specification](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec) defines `*` as a wildcard and `$` as the end of the URL. `Disallow: /*.pdf$` matches URLs ending in `.pdf`, not a PDF URL followed by a query string. `Disallow: /*?` can catch URLs with query strings, including pagination and tracking parameters. `Disallow: /en` matches `/enquiry` and `/energy`; `/inquiry` does not match that prefix. `Disallow: /http` and `Disallow: /https` match paths, not protocols.

Directory rules should end with a slash when you mean the directory and everything under it. For example, `Disallow: /en/` matches `/en/services` but not `/energy` or the bare `/en` path. Test the rules against Google's documented matching behavior and, more importantly, with a crawl of the live file plus a list of money URLs. Do not test only on staging if CDN rules differ.

User-agent groups are matched by longest bot name, not by stacking every mythic bot you found on a forum. A group for `Googlebot` and a group for `*` are different. AdsBot is not covered by `*` in Google's documentation the way other crawlers are; if you must address ads crawlers, name them. Copy-pasting a 200-line "block AI bots" file onto a marketing site has started to block more than the author could explain. If you block a crawler, know which one and why.

## Sitemap Lines That Point At The Wrong World

Sitemap: lines in robots.txt must be absolute URLs. Google does not guess www versus non-www or http versus https. Pointing sitemap at `http://staging.example.com/sitemap.xml` on a production robots file is a gift to confusion. Pointing at a sitemap that lists URLs you also Disallow is a mixed instruction: you invited crawl of URLs you forbade.

Sitemaps are a hint about what you want crawled. robots.txt is a constraint on what may be crawled. They should agree. After a migration, update both, on the host Google uses.

## robots.txt Is Not A Lock

robots.txt is public. Disallow: /private-folder/ advertises the folder. It does not lock it. Google Search Central says if you want something off the public web, password-protect it or do not put it on the server. We still find /backup.zip, /wp-admin/ with no rate limit, and /dev/ named in robots as if that were access control. Treat those as security tickets, not SEO tickets.

Different robots.txt by user-agent at the CDN, or blocking Googlebot by IP because a WAF panicked, can look like a robots problem in Search Console when the file itself is clean. If the file allows a URL and fetch as Google fails, look at the firewall, geo rules, and bot challenges. Our [technical SEO work](/technical-seo-services-philippines/) treats robots, headers, and WAF as one crawl path, because Googlebot only cares that the request failed.

## A Go-Live Check That Would Have Caught Most Incidents

Before a production deploy, fetch the public /robots.txt. Confirm there is no unintended `Disallow: /` for `*`. Confirm money URL paths are not matched by a wildcard. Confirm CSS and JS paths used in the HTML are allowed. Confirm sitemap lines are production URLs. Confirm staging hosts remain blocked and production is not using the staging file. Then inspect three money URLs in Search Console.

After deploy, watch "Blocked by robots.txt" and "Crawled - currently not indexed" as different buckets. They are not the same bug. The first indicates a crawl restriction. The second means Google crawled the page but has not currently indexed it; the label alone does not identify the cause. Inspect the page, rendering, canonical signals and indexing history before deciding what to change.

If you are in a redesign or host move, put this file on the same checklist as redirects and canonicals. Our [website migration SEO checklist](/blog/website-migration-seo-checklist/) is the companion for that sequence. robots.txt is the first fetch. It should not be the last thing anyone opens.

## Treat Every Edit As A Release

One line in this file can take a whole site out of the crawl, so we never treat it as a quick text edit. Each change gets a brief with the rule being added or removed, the URL patterns it is meant to match, a list of money URLs that must stay allowed, and the test we will run after release. The previous version is saved and the change is logged with its owner and live date. If you are about to launch a redesign, also check the page-level instruction covered in [accidental noindex after a redesign](/blog/accidental-noindex-after-a-redesign/). This is standard in our [technical SEO](/technical-seo-services-philippines/) and [website migration](/website-migration-services/) work.

## What We Do When A Site Is Already Dark

We take the live robots.txt, the previous version from git or hosting history if it exists, and the Search Console coverage numbers. We restore crawl permission for the templates that earn. We do not "open everything" if the catalog has infinite facets; we open what should rank and keep crawl waste fenced. We submit sitemaps that match. We inspect the money URLs rather than waiting for a blog post to age.

Then we add a monitor: a scheduled fetch of /robots.txt and a diff against the last known good file. Most disasters are a one-line change from a plugin or a clone. A weekly ranking report will see it late. A file diff sees it the day it ships.

If you suspect Googlebot is being polite because you asked it not to come in, [send the live robots.txt URL and the money pages](/contact/). We can tell you whether the file is the block, whether noindex is the block, or whether the crawler never reaches the host at all.

## robots.txt Questions

### What does "Googlebot blocked by robots.txt" mean?

It means a Disallow rule in your robots.txt matches that URL, so Googlebot will not crawl it. If the URL is a page you want in search, find the rule that matches (often a wildcard or a leftover staging line), narrow or remove it, and use URL Inspection's live test to confirm crawling is allowed.

### Should I use robots.txt or noindex to keep a page out of Google?

Use noindex. robots.txt controls crawling, not indexing, and a blocked URL can still appear in results if other pages link to it. Google has to be allowed to crawl a page to see its noindex, so do not Disallow a URL you are trying to remove from the index.

### Should I disallow pagination in robots.txt?

Usually not. Paginated pages are how Google reaches products and posts deeper in a list. Blocking them can cut off discovery of those items. Block only parameters that create endless duplicates, such as sort orders or session IDs, and keep the main paginated series crawlable.

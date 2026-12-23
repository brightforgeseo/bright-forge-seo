// Centralized author profile data used by blog articles and author detail pages.
// Slug is the URL segment (e.g. /authors/ben-lowe/).

export const authors = {
  'ben-lowe': {
    slug: 'ben-lowe',
    metaDescription: 'Ben Lowe leads SEO strategy at Bright Forge in Quezon City. His 15+ years in search span ecommerce, SaaS and local businesses in the UK and US.',
    name: 'Ben Lowe',
    role: 'SEO Director',
    shortBio:
      'SEO Director of Bright Forge SEO. Ben has worked in SEO for more than 15 years with ecommerce, SaaS and local service businesses in the UK and United States, holds a marketing degree from London Metropolitan University, and leads SEO strategy from Quezon City.',
    longBio: [
      'Ben is the SEO Director of Bright Forge SEO. He has worked in SEO for more than 15 years and holds a marketing degree from London Metropolitan University.',
      'His experience includes work with ecommerce startups, SaaS companies, local businesses and larger corporations in the UK and the United States.',
      'He is based in Quezon City, Metro Manila, and leads the Bright Forge team from there.'
    ],
    avatar: '/images/About us/ben-lowe-owner.webp',
    location: 'Quezon City, Philippines',
    education: 'Marketing Degree, London Metropolitan University',
    yearsExperience: '15+',
    expertise: [
      'On-Page SEO',
      'Off-Page SEO',
      'AI-Driven Search Optimization',
      'Technical SEO',
      'E-commerce SEO',
      'Local SEO',
      'Content Strategy',
      'AI search readiness'
    ],
    industries: [
      'E-commerce',
      'SaaS',
      'Local Businesses',
      'Finance & Crypto',
      'Real Estate',
      'Home Services',
      'Gaming',
      'Pet Industry'
    ],
    faqs: [
      {
        question: 'What industries has Ben worked with?',
        answer:
          'Ben has worked with ecommerce startups, SaaS companies, local businesses and larger corporations in the UK and the United States.'
      }
    ],
    linkedin: '',
    twitter: '',
    email: 'seo@brightforgeseo.com'
  },
  'sassin-lowe': {
    slug: 'sassin-lowe',
    metaDescription: 'Sassin Lowe founded Bright Forge SEO in Quezon City. She runs operations, oversees campaign delivery and keeps clients informed about the work.',
    name: 'Sassin Lowe',
    role: 'Owner & Founder',
    shortBio:
      'Owner and Founder of Bright Forge SEO Agency. Sassin leads operations and keeps delivery, reporting and client communication aligned with the work that is actually being done.',
    longBio: [
      'Sassin is the owner and founder of Bright Forge SEO Agency and runs the operational side of the company from Quezon City.',
      'The job is to keep campaigns moving: scope, delivery rhythm, reporting and the gap between what was recommended and what was implemented.',
      'That operational check is part of how we keep public claims and client reporting honest.'
    ],
    avatar: '/images/About us/sassin-lowe-owner.webp',
    location: 'Quezon City, Philippines',
    education: '',
    yearsExperience: '',
    expertise: ['SEO operations', 'Client reporting', 'Delivery quality'],
    industries: ['E-commerce', 'Local businesses', 'Service businesses'],
    faqs: [],
    linkedin: '',
    twitter: '',
    email: 'seo@brightforgeseo.com'
  },
  'jani-a-canonero': {
    slug: 'jani-a-canonero',
    metaDescription: 'Jani A. Cañonero leads campaign delivery at Bright Forge, checking technical fixes, on-page changes and reporting against the agreed SEO brief.',
    name: 'Jani A. Cañonero',
    role: 'Head of Team',
    shortBio:
      'Head of Team at Bright Forge SEO. Jani manages campaign delivery, checks changes against the brief and reviews performance in Search Console.',
    longBio: [
      'Jani manages SEO campaigns for Bright Forge from Quezon City, including tasking, quality checks and the weekly delivery loop.',
      'The work covers technical recommendations, on-page changes, content briefs and reporting that can be tied back to Search Console and ranking data.',
      'Named ownership matters: if a recommendation ships, it has been through this review rather than left as an unsigned agency note.'
    ],
    avatar: '/images/About us/Janin-seo-manager.webp',
    location: 'Quezon City, Philippines',
    education: '',
    yearsExperience: '',
    expertise: ['Campaign management', 'On-page SEO', 'Technical SEO', 'Reporting'],
    industries: ['E-commerce', 'Local services', 'International brands'],
    faqs: [],
    linkedin: '',
    twitter: '',
    email: 'seo@brightforgeseo.com'
  },
  'jewe-o-manalo': {
    slug: 'jewe-o-manalo',
    metaDescription: 'Jewe O. Manalo works on keyword research, technical SEO and on-page improvements at Bright Forge, checking the changes on live websites.',
    name: 'Jewe O. Manalo',
    role: 'SEO Expert',
    shortBio:
      'SEO Expert at Bright Forge. Jewe maps keywords to pages, checks technical issues and verifies changes on the live site.',
    longBio: [
      'Jewe handles the specialist SEO work inside Bright Forge campaigns: keyword mapping, technical checks and on-page changes.',
      'Recommendations are written so a developer or editor can implement them, then checked on the live URL rather than left in a spreadsheet.',
      'That implementation loop is how we keep advice tied to pages that actually exist.'
    ],
    avatar: '/images/About us/jewe-seo-expert.webp',
    location: 'Quezon City, Philippines',
    education: '',
    yearsExperience: '',
    expertise: ['Keyword research', 'Technical SEO', 'Content optimization'],
    industries: ['E-commerce', 'Service businesses', 'SaaS'],
    faqs: [],
    linkedin: '',
    twitter: '',
    email: 'seo@brightforgeseo.com'
  }
};

// Misspellings found on older CMS posts, mapped to the correct display name (the CMS is not edited).
export const EARLIER_NAMES = {
  'janin a. cañonero': 'Jani A. Cañonero',
  'janin a. canonero': 'Jani A. Cañonero',
  'jaine canonero': 'Jani A. Cañonero'
};

// The display name for a CMS author field, with earlier misspellings corrected.
export function displayAuthorName(name) {
  const raw = String(name || '').trim();
  return EARLIER_NAMES[raw.toLowerCase()] || raw;
}

// Given an author display name, return the slug used in URLs (or null if unknown).
export function getAuthorSlug(name) {
  if (!name) return null;
  const target = String(name).trim().toLowerCase();
  // Earlier spellings used on older CMS posts.
  if (EARLIER_NAMES[target]) return getAuthorSlug(EARLIER_NAMES[target]);
  for (const key of Object.keys(authors)) {
    if (authors[key].name.toLowerCase() === target) return key;
  }
  return null;
}

export function getAuthorBySlug(slug) {
  return authors[slug] || null;
}

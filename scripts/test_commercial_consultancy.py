import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class Coverage(unittest.TestCase):
 def test_consultancy_has_existing_owner_and_visible_offer(self):
  s=(ROOT/'src/pages/seo-audit-services.astro').read_text()
  self.assertIn('title="SEO Audit & Consultancy Philippines | Bright Forge"',s)
  self.assertIn('SEO Audits and <span>Consultancy in the Philippines</span>',s)
  self.assertIn('id="seo-consultancy"',s)
  self.assertIn('What needs a consultant, and what needs a delivery team?',s.replace('<span>','').replace('</span>',''))
  self.assertIn('href="/seo-services-philippines/"',s)
  self.assertFalse((ROOT/'src/pages/seo-consultancy.astro').exists())
 def test_desktop_mobile_discover_consultancy_on_existing_route(self):
  s=(ROOT/'src/components/LegacyHeader.astro').read_text()
  # Both layouts render the same links. Check the route and label in the SEO group.
  seo=s.split("id: 'seo'",1)[1].split('extras:',1)[0]
  self.assertEqual(seo.count("name: 'SEO Audits & Consultancy', href: '/seo-audit-services/'"),1)
  shared=s.split('id="mobile-menu"',1)[1]
  self.assertIn('group.links.map',shared)
  self.assertIn('href={link.href}',shared)
  self.assertIn('{link.name}',shared)
if __name__=='__main__':unittest.main()

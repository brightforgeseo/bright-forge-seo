// Hero proof panels for the service pages converted in the redesign.
// Every item is taken from src/lib/bfProof.ts, where each start and end figure is copied from the
// published case study it links to. The first item on each page is the case its old hero already
// showed (src/lib/heroArt.ts BY_PAGE). Chart curves are stylised; the two figures are published.
import { technicalProof, ecommerceProof, homeProof } from './bfProof';
import type { ProofItem } from '../components/bf/scripts/proof';

const find = (list: ProofItem[], name: string) => {
  const item = list.find((c) => c.name === name);
  if (!item) throw new Error(`bfServiceProof: no published case named ${name}`);
  return item;
};
const pest = find(technicalProof, 'ThermoPest');
const boiler = find(technicalProof, 'Boiler and heating spares retailer');
const au = find(technicalProof, 'Speediance Australia');
const leather = find(ecommerceProof, 'Lost Dutchman Leather');
const bridal = find(ecommerceProof, 'Emily Bridalwear');
const nz = find(ecommerceProof, 'Speediance New Zealand');
// TeamStats is published in compact figures (200k to 268k), as the home page prints it.
const teamstats = find(homeProof, 'TeamStats');

export const serviceProof: Record<string, ProofItem[]> = {
  '/seo-services-philippines/': [bridal, pest, leather],
  '/seo-audit-services/': [pest, boiler, au],
  '/on-page-seo-services-philippines/': [bridal, leather, pest],
  '/keyword-research-services/': [leather, bridal, au],
  '/content-seo-services-philippines/': [bridal, leather, nz],
  '/backlink-seo-services-philippines/': [teamstats, pest, bridal],
};

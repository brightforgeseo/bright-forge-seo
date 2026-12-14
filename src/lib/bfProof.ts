// Proof-chart data for the redesign components (src/components/bf).
// Every start and end figure, change and period is copied from the published case study it links to,
// and matches src/lib/proofBand.ts and src/lib/heroArt.ts. Change the case study first, then this file.
// The chart curves drawn between the two figures are stylised (see SHAPES in components/bf/scripts/proof.ts).
import type { ProofItem } from '../components/bf/scripts/proof';

const YOY = 'Three months against the same three months a year earlier';
const SIX = 'Six months against the previous six';

const CASES = {
  bridal: { name: 'Emily Bridalwear', from: 7410, to: 17600, fromLabel: '7,410', toLabel: '17,600', chip: '+137.5%', period: YOY, href: '/case-studies/bridal-dress-designer-seo/' },
  leather: { name: 'Lost Dutchman Leather', from: 15200, to: 22700, fromLabel: '15,200', toLabel: '22,700', chip: '+49.3%', period: YOY, href: '/case-studies/leather-wallet-ecommerce-seo/' },
  teamstats: { name: 'TeamStats', from: 200000, to: 268000, fromLabel: '200,000', toLabel: '268,000', chip: '+34%', period: YOY, href: '/case-studies/football-app-seo/' },
  pest: { name: 'ThermoPest', from: 10300, to: 23500, fromLabel: '10,300', toLabel: '23,500', chip: '+128%', period: SIX, href: '/case-studies/pest-control-core-update-seo/' },
  boiler: { name: 'Boiler and heating spares retailer', from: 14100, to: 16600, fromLabel: '14,100', toLabel: '16,600', chip: '+18%', period: 'Successive six-month periods', href: '/case-studies/boiler-heating-spares-seo/' },
  nz: { name: 'Speediance New Zealand', from: 927, to: 2570, fromLabel: '927', toLabel: '2,570', chip: '+177%', period: SIX, href: '/case-studies/speediance-nz-fitness-seo/' },
  au: { name: 'Speediance Australia', from: 6550, to: 10900, fromLabel: '6,550', toLabel: '10,900', chip: '+66%', period: SIX, href: '/case-studies/speediance-au-fitness-seo/' },
} satisfies Record<string, ProofItem>;

/** Inner-page proof panels: organic clicks, start and end as published. */
export const technicalProof: ProofItem[] = [CASES.pest, CASES.boiler, CASES.au];
export const ecommerceProof: ProofItem[] = [CASES.leather, CASES.bridal, CASES.au, CASES.nz];

/** Home hero chart: the same four cases in compact "k" figures, as the home page already prints them. */
export const homeProof: ProofItem[] = [
  { ...CASES.bridal, from: 7.41, to: 17.6, fromLabel: '7.41k', toLabel: '17.6k', kind: 'k', fromCaption: 'Same three months a year earlier' },
  { ...CASES.leather, from: 15.2, to: 22.7, fromLabel: '15.2k', toLabel: '22.7k', kind: 'k', fromCaption: 'Same three months a year earlier' },
  { ...CASES.teamstats, from: 200, to: 268, fromLabel: '200k', toLabel: '268k', kind: 'k', fromCaption: 'Same three months a year earlier' },
  { ...CASES.pest, from: 10.3, to: 23.5, fromLabel: '10.3k', toLabel: '23.5k', kind: 'k', fromCaption: 'The previous six months' },
];

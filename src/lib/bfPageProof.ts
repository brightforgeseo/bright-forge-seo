// Hero proof panels for sector and focused service pages (batch B of the redesign).
// Each page shows the same published case its old hero evidence showed (src/lib/heroArt.ts BY_PAGE).
// Start and end figures, change and period are copied from the published case studies, matching
// src/lib/bfProof.ts and src/lib/proofBand.ts. The chart curves are stylised (components/bf/scripts/proof.ts).
import type { ProofItem } from '../components/bf/scripts/proof';

const SIX = 'Six months against the previous six';
const YOY = 'Three months against the same three months a year earlier';

const teamstats: ProofItem = { name: 'TeamStats', from: 200000, to: 268000, fromLabel: '200,000', toLabel: '268,000', chip: '+34%', period: YOY, href: '/case-studies/football-app-seo/' };
const pest: ProofItem = { name: 'ThermoPest', from: 10300, to: 23500, fromLabel: '10,300', toLabel: '23,500', chip: '+128%', period: SIX, href: '/case-studies/pest-control-core-update-seo/' };
const au: ProofItem = { name: 'Speediance Australia', from: 6550, to: 10900, fromLabel: '6,550', toLabel: '10,900', chip: '+66%', period: SIX, href: '/case-studies/speediance-au-fitness-seo/' };
const conscient: ProofItem = { name: 'Conscient', from: 13200, to: 15700, fromLabel: '13,200', toLabel: '15,700', chip: '+19%', period: SIX, href: '/case-studies/consulting-firm-seo/' };

export const pageProof: Record<string, ProofItem[]> = {
  '/football-soccer-seo-services/': [teamstats],
  '/home-services-seo/': [pest],
  '/b2b-seo-services/': [conscient],
  '/international-seo-services/': [au],
};

// Turns a case study's published metric rows ({ label, before, after, change }) into
// ProofItems for the redesign's MetricStage. Only the published start and end labels
// are shown; the chart line between them is stylised (see src/components/bf/scripts/proof.ts).
import type { ProofItem } from '../components/bf/scripts/proof';

export interface CaseMetric { label: string; before: string; after: string; change: string; }

function parse(v: string): { n: number; kind: ProofItem['kind'] } {
  const m = v.trim().match(/^([\d.,]+)\s*([kKmM%]?)$/);
  if (!m) return { n: 0, kind: 'int' };
  const n = parseFloat(m[1].replace(/,/g, ''));
  const unit = m[2].toLowerCase();
  if (unit === '%') return { n, kind: 'pct' };
  if (unit === 'k') return { n, kind: 'k' };
  if (unit === 'm') return { n: n * 1000, kind: 'k' }; // counts in thousands; the final label keeps the published "M"
  return { n, kind: n < 100 && /\./.test(m[1]) ? 'pos' : 'int' };
}

export function caseProofItems(metrics: CaseMetric[], period: string, fromCaption: string): ProofItem[] {
  return metrics.map((m) => {
    const a = parse(m.before);
    const b = parse(m.after);
    return { name: m.label, chip: m.change, from: a.n, to: b.n, fromLabel: m.before, toLabel: m.after, kind: b.kind, period, fromCaption };
  });
}

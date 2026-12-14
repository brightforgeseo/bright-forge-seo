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

export interface CaseResultRow { metric: string; before: string; after: string; improvement: string; }

/** Result rows that can be drawn honestly with the always-rising stylised curve: a count or rate
 *  that went up. Position rows (lower is better) and anything that fell stay in the static table. */
export function chartableResults(rows: CaseResultRow[]): CaseMetric[] {
  return rows
    .filter((r) => !/position/i.test(r.metric))
    .filter((r) => {
      const a = parse(r.before); const b = parse(r.after);
      return a.n > 0 && b.n > a.n && (a.kind === b.kind || (a.kind !== 'pct' && b.kind !== 'pct'));
    })
    .map((r) => ({ label: r.metric, before: r.before, after: r.after, change: r.improvement }));
}

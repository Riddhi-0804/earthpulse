import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText } from 'lucide-react';
import {
  DEMO_HAZARD_METRICS,
  DEMO_META,
  DEMO_RECOMMENDATIONS,
  DEMO_SECTORS,
  type DemoHazardId,
  type DemoScenario,
} from '../../data/demoWorkspaceData';

interface ReportGeneratorViewProps {
  scenario: DemoScenario;
  reviewedIds: string[];
}

export function ReportGeneratorView({ scenario, reviewedIds }: ReportGeneratorViewProps) {
  const [selectedHazards, setSelectedHazards] = useState<DemoHazardId[]>([
    'flood',
    'heatwave',
    'drought',
    'landslide',
  ]);
  const [includeAssumptions, setIncludeAssumptions] = useState(true);
  const [includeRecommendations, setIncludeRecommendations] = useState(true);
  const [copied, setCopied] = useState(false);

  const toggleHazard = (id: DemoHazardId) => {
    setSelectedHazards((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const reportMarkdown = useMemo(() => {
    const lines: string[] = [
      '# EARTHPULSE — SAMPLE PREPAREDNESS BRIEFING',
      `**Classification:** SIMULATED DATA · DEMONSTRATION REPORT`,
      `**Workspace:** Demo Operations Centre (Read-Only Analyst Mode)`,
      `**Region:** ${DEMO_META.regionLabel}`,
      `**Active Scenario:** ${scenario.name} (${scenario.timeframe})`,
      '',
      '> Disclaimer: All observations, assessments, and recommendations in this document are fictional demonstration records generated for evaluation purposes only. They do not represent real-world data or official warnings.',
      '',
      '## 1. Executive Summary',
      scenario.summary,
      '',
      `**Illustrative Cascade Note:** ${scenario.cascadeNote}`,
      '',
    ];

    if (includeAssumptions) {
      lines.push('## 2. Scenario Assumptions (Simulated)');
      scenario.assumptions.forEach((a) => lines.push(`- ${a}`));
      lines.push('');
    }

    lines.push('## 3. Hazard Overview');
    DEMO_HAZARD_METRICS.filter((h) => selectedHazards.includes(h.id)).forEach((h) => {
      const level = scenario.hazardLevels[h.id];
      lines.push(`### ${h.name} — ${level.label}`);
      lines.push(h.summary);
      lines.push(`- Note: ${level.scoreNote}`);
      lines.push(`- Exposed Sectors: ${h.exposedSectors.join(', ')}`);
      lines.push('');
    });

    lines.push('## 4. Sector Snapshot');
    DEMO_SECTORS.forEach((s) => {
      const risk = scenario.sectorModifiers[s.id] ?? s.baseRisk;
      lines.push(`- ${s.code} ${s.name}: ${risk.toUpperCase()} (Simulated) — ${s.populationEstimate}`);
    });
    lines.push('');

    if (includeRecommendations) {
      lines.push('## 5. Preparedness Considerations (Review Only)');
      DEMO_RECOMMENDATIONS.filter((r) => selectedHazards.includes(r.hazard)).forEach((r) => {
        const status = reviewedIds.includes(r.id) ? '[Reviewed in Demo]' : '[Pending Review]';
        lines.push(`- **${r.priority}** ${status}: ${r.title} (${r.sector})`);
        lines.push(`  - Source Chain: ${r.sourceChain}`);
        lines.push(`  - Suggested Action: ${r.suggestedAction}`);
      });
      lines.push('');
    }

    lines.push('---');
    lines.push('Generated locally in EarthPulse Demo Operations Centre (No backend API used).');
    return lines.join('\n');
  }, [scenario, selectedHazards, includeAssumptions, includeRecommendations, reviewedIds]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportMarkdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback safely if clipboard unavailable in sandbox
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([reportMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `earthpulse-sample-report-${scenario.id}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Builder Controls */}
      <div className="xl:col-span-4 rounded-2xl bg-[#102820]/75 border border-[rgba(164,185,154,0.18)] p-6 space-y-6">
        <div>
          <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#B7E47A]">
            Local Briefing Generator
          </p>
          <h2 className="mt-1 font-display text-[20px] font-semibold text-[#E8EEE8]">
            Sample Preparedness Report
          </h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#82958A]">
            Configure which simulated sections to include in a downloadable Markdown briefing for{' '}
            <span className="text-[#E8EEE8]">{scenario.name}</span>.
          </p>
        </div>

        <fieldset className="space-y-2.5">
          <legend className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#A4B99A]">
            Included Hazard Domains
          </legend>
          <div className="space-y-2 pt-1">
            {DEMO_HAZARD_METRICS.map((h) => {
              const checked = selectedHazards.includes(h.id);
              return (
                <label
                  key={h.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#071713]/70 border border-[rgba(164,185,154,0.14)] text-[13.5px] text-[#E8EEE8] cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleHazard(h.id)}
                      className="accent-[#B7E47A] w-4 h-4 cursor-pointer"
                    />
                    <span>{h.name}</span>
                  </span>
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: h.semanticColor }}
                  />
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-2.5 pt-3 border-t border-[rgba(164,185,154,0.14)]">
          <label className="flex items-center gap-2.5 text-[13.5px] text-[#E8EEE8]/90 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAssumptions}
              onChange={(e) => setIncludeAssumptions(e.target.checked)}
              className="accent-[#B7E47A] w-4 h-4 cursor-pointer"
            />
            <span>Include scenario assumptions</span>
          </label>
          <label className="flex items-center gap-2.5 text-[13.5px] text-[#E8EEE8]/90 cursor-pointer">
            <input
              type="checkbox"
              checked={includeRecommendations}
              onChange={(e) => setIncludeRecommendations(e.target.checked)}
              className="accent-[#B7E47A] w-4 h-4 cursor-pointer"
            />
            <span>Include preparedness considerations</span>
          </label>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={handleDownload}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#B7E47A] text-[#071713] font-semibold text-[13.5px] hover:bg-[#c8ef93] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Sample Report (.md)</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg border border-[rgba(164,185,154,0.26)] text-[#E8EEE8] font-medium text-[13px] hover:border-[#A4B99A]/60 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#B7E47A]" />
                <span>Copied to clipboard</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#A4B99A]" />
                <span>Copy Report Text</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Preview */}
      <div className="xl:col-span-8 rounded-2xl bg-[#071713] border border-[rgba(164,185,154,0.2)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[rgba(164,185,154,0.14)] bg-[#102820]/55 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#E8EEE8]">
            <FileText className="w-4 h-4 text-[#B7E47A]" />
            <span>earthpulse-sample-report-{scenario.id}.md</span>
          </div>
          <span className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#B7E47A]">
            SIMULATED DATA
          </span>
        </div>

        <pre className="p-6 text-[13px] leading-[1.7] font-mono text-[#E8EEE8]/85 whitespace-pre-wrap overflow-x-auto max-h-[600px] overflow-y-auto">
          {reportMarkdown}
        </pre>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ChevronDown, ChevronUp, GitBranch } from 'lucide-react';
import type { ChainReactionPathway, OperatingMode } from '../../types/commandCentre';
import { SEVERITY_META } from './hazardTheme';

interface ChainReactionPanelProps {
  pathway: ChainReactionPathway;
  mode: OperatingMode;
}

export function ChainReactionPanel({ pathway, mode }: ChainReactionPanelProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(pathway.nodes[0]?.id ?? '');
  const prefersReduced = useReducedMotion();

  // When selected zone changes, automatically focus its primary hazard node (step 3)
  useEffect(() => {
    setSelectedNodeId(pathway.nodes[2]?.id ?? pathway.nodes[0]?.id ?? '');
  }, [pathway.zoneId, pathway.nodes]);

  const activeNode =
    pathway.nodes.find((n) => n.id === selectedNodeId) ?? pathway.nodes[0];

  return (
    <section
      aria-label="Environmental Chain Reaction panel"
      className="flex flex-col rounded-xl bg-[#0b1f19] border border-[rgba(164,185,154,0.2)] overflow-hidden h-full"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-[rgba(164,185,154,0.16)] bg-[#081914] space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <GitBranch className="w-4.5 h-4.5 text-[#B7E47A] shrink-0" />
            <h2 className="font-display text-[15.5px] font-semibold tracking-[0.05em] uppercase text-[#E8EEE8] truncate">
              Environmental Chain Reaction
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[#B7E47A] uppercase tracking-[0.08em] shrink-0">
            {mode === 'live' ? 'Model Est.' : 'Simulated'}
          </span>
        </div>
        <p className="text-[13.5px] leading-relaxed text-[#82958A]">
          Understand how one environmental trigger can create cascading consequences.
        </p>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 p-5 sm:p-6 space-y-5 overflow-y-auto">
        {/* Trigger & Confidence Summary */}
        <div className="rounded-lg bg-[#071713]/90 border border-[rgba(164,185,154,0.16)] p-4 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-[11px] tracking-[0.1em] uppercase text-[#A4B99A]">
              {pathway.headline}
            </span>
            <span className="font-mono text-[11px] text-[#82958A]">
              {pathway.zoneName}
            </span>
          </div>

          <p className="text-[13.5px] text-[#E8EEE8] leading-relaxed">
            <span className="text-[#B7E47A] font-medium">Trigger:</span>{' '}
            {pathway.triggerCondition}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-[rgba(164,185,154,0.12)] font-mono text-[11.5px]">
            <div>
              <span className="block text-[#82958A]">Est. Likelihood</span>
              <span
                className="text-[17px] font-medium text-[#E8EEE8] tabular-nums"
                data-testid="chain-likelihood"
              >
                {pathway.estimatedLikelihoodPct}%
              </span>
            </div>
            <div>
              <span className="block text-[#82958A]">Assessment Confidence</span>
              <span
                className="text-[17px] font-medium text-[#A4B99A] tabular-nums"
                data-testid="chain-confidence"
              >
                {pathway.confidencePct}% ({pathway.confidenceLabel})
              </span>
            </div>
          </div>

          <p className="font-mono text-[11px] leading-relaxed text-[#82958A] pt-0.5">
            {pathway.configuredThreshold} · Source: {pathway.dataSource}
          </p>
        </div>

        {/* Connected 5-Node Cascade Flow */}
        <div className="space-y-0" role="list" aria-label="Cascading hazard sequence">
          {pathway.nodes.map((node, index) => {
            const sev = SEVERITY_META[node.severity];
            const isSelected = activeNode?.id === node.id;

            return (
              <div key={node.id} role="listitem" className="flex flex-col">
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  aria-expanded={isSelected}
                  className={`w-full text-left rounded-lg border px-4 py-3.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#133026] border-[#B7E47A]/60'
                      : 'bg-[#071713]/75 border-[rgba(164,185,154,0.16)] hover:border-[#A4B99A]/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#82958A]">
                        0{node.step} · {node.stageLabel}
                      </span>
                      <span className="block font-display text-[14.5px] font-semibold text-[#E8EEE8] truncate mt-0.5">
                        {node.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="text-right">
                        <span
                          className="block font-mono text-[13.5px] font-medium tabular-nums"
                          style={{ color: sev.color }}
                        >
                          {node.measurement}
                        </span>
                        <span className="block font-mono text-[10.5px] uppercase text-[#82958A]">
                          {sev.label}
                        </span>
                      </div>
                      {isSelected ? (
                        <ChevronUp className="w-4 h-4 text-[#B7E47A]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#82958A]" />
                      )}
                    </div>
                  </div>

                  {/* Expanded Node Detail */}
                  {isSelected && (
                    <div className="mt-3 pt-3 border-t border-[rgba(164,185,154,0.16)] space-y-2.5 text-[13.5px]">
                      <p className="text-[#E8EEE8]/92 leading-relaxed">{node.explanation}</p>
                      <dl className="space-y-1.5 text-[12.5px] leading-relaxed">
                        <div>
                          <dt className="inline font-mono text-[#82958A]">Preceding Trigger: </dt>
                          <dd className="inline text-[#A4B99A]">{node.precedingTrigger}</dd>
                        </div>
                        <div>
                          <dt className="inline font-mono text-[#82958A]">Downstream Risk: </dt>
                          <dd className="inline text-[#E8EEE8]">{node.downstreamConsequence}</dd>
                        </div>
                        <div>
                          <dt className="inline font-mono text-[#82958A]">Supporting Data: </dt>
                          <dd className="inline text-[#A4B99A]">{node.supportingData}</dd>
                        </div>
                      </dl>
                      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#82958A] pt-1">
                        <span className="tabular-nums">
                          Likelihood: <strong className="text-[#E8EEE8]">{node.likelihoodPct}%</strong>
                        </span>
                        <span aria-hidden="true" className="text-[#315C43]">
                          ·
                        </span>
                        <span className="tabular-nums">
                          Confidence: <strong className="text-[#A4B99A]">{node.confidencePct}%</strong>
                        </span>
                        <span aria-hidden="true" className="text-[#315C43]">
                          ·
                        </span>
                        <span className="uppercase">{node.provenance.replace('_', ' ')}</span>
                      </div>
                    </div>
                  )}
                </button>

                {/* Directional Flow Connector */}
                {index < pathway.nodes.length - 1 && (
                  <div className="flex items-center justify-center h-7 relative" aria-hidden="true">
                    <span className="w-px h-full bg-[rgba(164,185,154,0.28)]" />
                    {!prefersReduced && (
                      <motion.span
                        className="absolute w-1.5 h-1.5 rounded-full bg-[#B7E47A]"
                        animate={{ y: [-10, 10], opacity: [0.2, 1, 0.2] }}
                        transition={{
                          duration: 1.8,
                          repeat: Infinity,
                          delay: index * 0.22,
                          ease: 'easeInOut',
                        }}
                      />
                    )}
                    <ArrowDown className="w-3.5 h-3.5 text-[#A4B99A] absolute bottom-0 bg-[#0b1f19]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

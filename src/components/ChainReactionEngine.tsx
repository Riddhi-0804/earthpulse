import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronRight, RotateCcw } from 'lucide-react';
import {
  ENGINE_COLUMNS,
  ENGINE_EDGES,
  ENGINE_NODES,
  type EngineCategory,
  type EngineNode,
} from '../data/earthpulseData';

function getConnectedGraph(selectedId: string | null) {
  if (!selectedId) {
    return {
      activeNodes: new Set(ENGINE_NODES.map((n) => n.id)),
      activeEdges: new Set(ENGINE_EDGES.map((e) => `${e.from}->${e.to}`)),
    };
  }

  const activeNodes = new Set<string>([selectedId]);
  const activeEdges = new Set<string>();

  // Walk upstream
  const upQueue = [selectedId];
  const seenUp = new Set<string>([selectedId]);
  while (upQueue.length > 0) {
    const current = upQueue.shift()!;
    for (const edge of ENGINE_EDGES) {
      if (edge.to === current) {
        activeEdges.add(`${edge.from}->${edge.to}`);
        if (!seenUp.has(edge.from)) {
          seenUp.add(edge.from);
          activeNodes.add(edge.from);
          upQueue.push(edge.from);
        }
      }
    }
  }

  // Walk downstream
  const downQueue = [selectedId];
  const seenDown = new Set<string>([selectedId]);
  while (downQueue.length > 0) {
    const current = downQueue.shift()!;
    for (const edge of ENGINE_EDGES) {
      if (edge.from === current) {
        activeEdges.add(`${edge.from}->${edge.to}`);
        if (!seenDown.has(edge.to)) {
          seenDown.add(edge.to);
          activeNodes.add(edge.to);
          downQueue.push(edge.to);
        }
      }
    }
  }

  return { activeNodes, activeEdges };
}

function edgePath(from: EngineNode, to: EngineNode) {
  const midX = (from.x + to.x) / 2;
  return `M ${from.x} ${from.y} C ${midX} ${from.y}, ${midX} ${to.y}, ${to.x} ${to.y}`;
}

const CATEGORY_ACCENT: Record<EngineCategory, string> = {
  trigger: '#A4B99A',
  hazard: '#B7E47A',
  infrastructure: '#9AC08F',
  community: '#E8EEE8',
  action: '#B7E47A',
};

export function ChainReactionEngine() {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const focusedId = hoveredNodeId ?? selectedNodeId;
  const isFiltered = focusedId !== null;

  const nodeMap = useMemo(() => {
    const map = new Map<string, EngineNode>();
    for (const n of ENGINE_NODES) map.set(n.id, n);
    return map;
  }, []);

  const { activeNodes, activeEdges } = useMemo(
    () => getConnectedGraph(focusedId),
    [focusedId]
  );

  const focusedNode = focusedId ? nodeMap.get(focusedId) ?? null : null;

  const upstreamCount = focusedNode
    ? ENGINE_EDGES.filter((e) => e.to === focusedNode.id).length
    : 0;
  const downstreamCount = focusedNode
    ? ENGINE_EDGES.filter((e) => e.from === focusedNode.id).length
    : 0;

  return (
    <section
      id="our-intelligence"
      className="relative py-24 lg:py-32 scroll-mt-16 bg-[#0b1f19] border-t border-[rgba(164,185,154,0.14)] overflow-hidden"
    >
      {/* Subtle topographic grid backdrop */}
      <div aria-hidden="true" className="absolute inset-0 ep-topo-grid opacity-55 pointer-events-none" />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 55% at 50% 42%, rgba(49,92,67,0.22) 0%, rgba(11,31,25,0) 72%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10">
        {/* Header Row + Reset Control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6 }}
              className="font-mono text-[11.5px] tracking-[0.2em] uppercase text-[#B7E47A] mb-4"
            >
              02 · Environmental Chain Reaction Engine
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, delay: 0.06 }}
              className="font-display font-semibold text-[#E8EEE8] text-[clamp(2rem,3.9vw,3.4rem)] leading-[1.08] tracking-[-0.02em] [text-wrap:balance]"
            >
              Meet the intelligence behind the chain.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: 0.12 }}
              className="mt-5 text-[16px] leading-[1.7] text-[#A4B99A]/90 max-w-2xl"
            >
              EarthPulse connects environmental observations, potential hazards and real-world
              exposure. Select any node to isolate its upstream drivers and downstream consequences.
            </motion.p>
          </div>

          {/* Reset Network Control */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#82958A]">
              {selectedNodeId ? 'Filtered View' : 'Complete Network'}
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedNodeId(null);
                setHoveredNodeId(null);
              }}
              disabled={!selectedNodeId}
              className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer ${
                selectedNodeId
                  ? 'border-[#B7E47A]/55 bg-[#B7E47A]/12 text-[#B7E47A] hover:bg-[#B7E47A] hover:text-[#071713]'
                  : 'border-[rgba(164,185,154,0.18)] text-[#82958A]/60 cursor-default'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Network</span>
            </button>
          </div>
        </div>

        {/* Network Canvas Surface */}
        <div className="rounded-[20px] bg-[#071713]/90 border border-[rgba(164,185,154,0.2)] overflow-hidden">
          {/* Desktop / Tablet Interactive SVG Network */}
          <div className="hidden md:block overflow-x-auto">
            <div className="min-w-[880px] p-6 lg:p-8">
              <svg
                viewBox="0 0 1100 540"
                className="w-full h-auto select-none"
                role="img"
                aria-label="Illustrative Environmental Chain Reaction Engine network connecting triggers, hazards, infrastructure impacts, community exposure, and preparedness actions"
              >
                <defs>
                  <filter id="ep-node-glow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Column Guides & Labels */}
                {ENGINE_COLUMNS.map((col) => (
                  <g key={col.id}>
                    <line
                      x1={col.x}
                      y1={64}
                      x2={col.x}
                      y2={495}
                      stroke="rgba(164,185,154,0.1)"
                      strokeDasharray="3 6"
                    />
                    <text
                      x={col.x}
                      y={34}
                      textAnchor="middle"
                      fill="#A4B99A"
                      fontSize="11"
                      fontFamily="IBM Plex Mono, monospace"
                      letterSpacing="1.4"
                    >
                      {col.title.toUpperCase()}
                    </text>
                  </g>
                ))}

                {/* Connecting Paths */}
                {ENGINE_EDGES.map((edge) => {
                  const from = nodeMap.get(edge.from);
                  const to = nodeMap.get(edge.to);
                  if (!from || !to) return null;
                  const edgeKey = `${edge.from}->${edge.to}`;
                  const isActive = activeEdges.has(edgeKey);
                  const d = edgePath(from, to);

                  return (
                    <g key={edgeKey}>
                      <path
                        d={d}
                        fill="none"
                        stroke={
                          isFiltered && isActive
                            ? '#B7E47A'
                            : isFiltered
                              ? 'rgba(164, 185, 154, 0.08)'
                              : 'rgba(164, 185, 154, 0.24)'
                        }
                        strokeWidth={isFiltered && isActive ? (edge.weight === 'primary' ? 2.1 : 1.5) : 1.1}
                        strokeOpacity={isFiltered && isActive ? (edge.weight === 'primary' ? 0.85 : 0.55) : 1}
                        className="transition-all duration-300"
                      />
                      {isFiltered && isActive && !prefersReduced && (
                        <path
                          d={d}
                          fill="none"
                          stroke="#B7E47A"
                          strokeWidth={1.6}
                          strokeDasharray="6 140"
                          strokeLinecap="round"
                          strokeOpacity={0.9}
                        >
                          <animate
                            attributeName="stroke-dashoffset"
                            from="146"
                            to="0"
                            dur="2.8s"
                            repeatCount="indefinite"
                          />
                        </path>
                      )}
                    </g>
                  );
                })}

                {/* Interactive Nodes */}
                {ENGINE_NODES.map((node) => {
                  const isFocused = focusedNode?.id === node.id;
                  const isConnected = activeNodes.has(node.id);
                  const accent = CATEGORY_ACCENT[node.category];

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      onClick={() =>
                        setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
                      }
                      onMouseEnter={() => setHoveredNodeId(node.id)}
                      onMouseLeave={() => setHoveredNodeId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Inspect ${node.label} (${node.categoryLabel})`}
                      aria-pressed={selectedNodeId === node.id}
                      className="cursor-pointer focus:outline-none"
                    >
                      {isFocused && (
                        <circle
                          r="24"
                          fill="rgba(183, 228, 122, 0.08)"
                          stroke="#B7E47A"
                          strokeOpacity="0.48"
                          strokeWidth="1"
                        />
                      )}

                      <rect
                        x="-72"
                        y="-22"
                        width="144"
                        height="44"
                        rx="10"
                        fill={
                          isFocused
                            ? '#143328'
                            : isFiltered && isConnected
                              ? '#102820'
                              : isFiltered
                                ? '#081511'
                                : '#102820'
                        }
                        stroke={
                          isFocused
                            ? '#B7E47A'
                            : isFiltered && isConnected
                              ? 'rgba(183, 228, 122, 0.48)'
                              : isFiltered
                                ? 'rgba(164, 185, 154, 0.1)'
                                : 'rgba(164, 185, 154, 0.28)'
                        }
                        strokeWidth={isFocused ? 1.6 : 1}
                        filter={isFocused ? 'url(#ep-node-glow)' : undefined}
                        className="transition-all duration-200"
                      />

                      <circle
                        cx="-54"
                        cy="0"
                        r={isFocused ? 4.2 : 3.2}
                        fill={
                          isFocused
                            ? '#B7E47A'
                            : isConnected
                              ? accent
                              : '#315C43'
                        }
                        className="transition-all duration-200"
                      />

                      <text
                        x="-40"
                        y="4.5"
                        fill={isConnected ? '#E8EEE8' : '#6f8176'}
                        fontSize="12.5"
                        fontWeight={isFocused ? '600' : '500'}
                        fontFamily="Space Grotesk, sans-serif"
                        className="transition-colors duration-200"
                      >
                        {node.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Mobile Node Explorer */}
          <div className="md:hidden p-5 space-y-5">
            {ENGINE_COLUMNS.map((col) => {
              const colNodes = ENGINE_NODES.filter((n) => n.category === col.id);
              return (
                <div key={col.id}>
                  <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#A4B99A] mb-2.5">
                    {col.title}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {colNodes.map((node) => {
                      const isFocused = focusedNode?.id === node.id;
                      const isConnected = activeNodes.has(node.id);
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() =>
                            setSelectedNodeId((prev) => (prev === node.id ? null : node.id))
                          }
                          className={`min-h-[40px] px-3.5 py-2 rounded-lg text-[13px] font-medium border transition-colors cursor-pointer ${
                            isFocused
                              ? 'bg-[#143328] border-[#B7E47A] text-[#B7E47A]'
                              : isFiltered && isConnected
                                ? 'bg-[#102820] border-[#B7E47A]/40 text-[#E8EEE8]'
                                : isFiltered
                                  ? 'bg-[#081511] border-[rgba(164,185,154,0.12)] text-[#6f8176]'
                                  : 'bg-[#102820]/80 border-[rgba(164,185,154,0.22)] text-[#E8EEE8]/90'
                          }`}
                        >
                          {node.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Contextual Inspection Bar */}
          <div className="border-t border-[rgba(164,185,154,0.16)] bg-[#102820]/65 px-6 lg:px-8 py-6 lg:py-7">
            <AnimatePresence mode="wait">
              {focusedNode ? (
                <motion.div
                  key={focusedNode.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-5">
                      <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] tracking-[0.14em] uppercase">
                        <span className="text-[#B7E47A]">{focusedNode.categoryLabel}</span>
                        <span aria-hidden="true" className="text-[#315C43]">
                          ·
                        </span>
                        <span className="text-[#82958A] tabular-nums">
                          {upstreamCount} upstream / {downstreamCount} downstream
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-[22px] sm:text-[24px] font-semibold text-[#E8EEE8] tracking-[-0.015em]">
                        {focusedNode.label}
                      </h3>
                      <p className="mt-2 text-[14.5px] leading-[1.65] text-[#A4B99A]/90">
                        {focusedNode.description}
                      </p>
                    </div>

                    <div className="lg:col-span-4">
                      <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A] mb-2.5">
                        Why Nodes Connect
                      </p>
                      <p className="text-[13.5px] leading-[1.65] text-[#E8EEE8]/85">
                        {focusedNode.significance}
                      </p>
                      <p className="mt-3 font-mono text-[11px] text-[#A4B99A]/85 leading-relaxed">
                        {focusedNode.evidencePlaceholder}
                      </p>
                    </div>

                    <div className="lg:col-span-3">
                      <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-[#82958A] mb-2.5">
                        Input Factors
                      </p>
                      <ul className="space-y-1.5">
                        {focusedNode.inputs.map((inp) => (
                          <li key={inp} className="text-[13px] text-[#E8EEE8]/85 flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-[#B7E47A]/80 shrink-0"
                            />
                            <span>{inp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Clickable Possible Consequence Pathway Strip */}
                  <div className="pt-4 border-t border-[rgba(164,185,154,0.14)] flex flex-col sm:flex-row sm:items-center gap-3">
                    <span className="font-mono text-[10.5px] tracking-[0.14em] uppercase text-[#82958A] shrink-0">
                      Illustrative Pathway:
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {focusedNode.pathwaySample.map((nodeId, idx) => {
                        const stepNode = nodeMap.get(nodeId);
                        if (!stepNode) return null;
                        const isCurrent = nodeId === focusedNode.id;
                        return (
                          <span key={nodeId} className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedNodeId(nodeId)}
                              className={`text-[12.5px] font-medium transition-colors cursor-pointer ${
                                isCurrent
                                  ? 'text-[#B7E47A]'
                                  : 'text-[#A4B99A] hover:text-[#E8EEE8]'
                              }`}
                            >
                              {stepNode.shortLabel}
                            </button>
                            {idx < focusedNode.pathwaySample.length - 1 && (
                              <ChevronRight className="w-3 h-3 text-[#315C43]" aria-hidden="true" />
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#B7E47A]">
                      Interactive Preview · Illustrative Structure Only
                    </p>
                    <p className="mt-1.5 text-[14.5px] text-[#E8EEE8]/90">
                      Select any node across the five categories above to highlight connected links, inspect why nodes relate, and trace a possible consequence pathway.
                    </p>
                  </div>
                  <p className="font-mono text-[11.5px] text-[#82958A] shrink-0 tabular-nums">
                    {ENGINE_NODES.length} nodes · {ENGINE_EDGES.length} conceptual links
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

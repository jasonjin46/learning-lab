import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import type { EpistemicKind, RigorousBasisItem } from './types';

interface RigorousBasisPanelProps {
  items: RigorousBasisItem[];
  lessonTitle?: string;
}

function kindClassName(kind: EpistemicKind): string {
  if (
    kind === '数学定理/交易所硬规则' ||
    kind === '会计/数学恒等式与央行硬机制' ||
    kind === '数学定理/算法定义'
  ) {
    return 'basis-kind basis-kind-theorem';
  }
  if (kind === '实证统计规律') return 'basis-kind basis-kind-empirical';
  return 'basis-kind basis-kind-heuristic';
}

export function RigorousBasisPanel({ items, lessonTitle }: RigorousBasisPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className="rigorous-panel" aria-label="严谨依据与原书出处">
      <button
        type="button"
        className="rigorous-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <div>
          <div className="rigorous-toggle-title">
            <BookOpen size={17} />
            <span>严谨依据与原书出处（{items.length} 条一手文献锚点）</span>
          </div>
          <div className="rigorous-toggle-sub">
            {open
              ? '已展开：严格数学公式、成立前提、失效边界与逐块精读页码出处'
              : `正面保持大白话直觉；点此展开查阅${lessonTitle ? `《${lessonTitle}》` : '本课'}的一手论文公式与原书页码`}
          </div>
        </div>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && (
        <div className="rigorous-body">
          {items.map((item, idx) => (
            <div key={idx} className="basis-item">
              <div className="basis-item-header">
                <span className={kindClassName(item.kind)}>{item.kind}</span>
                <strong>{item.title}</strong>
              </div>
              {item.formula && <pre className="basis-formula">{item.formula}</pre>}
              <div className="basis-meta">
                <div>
                  <strong>核心内容：</strong>
                  {item.summary}
                </div>
                <div>
                  <strong>成立前提：</strong>
                  {item.assumptions}
                </div>
                <div>
                  <strong>失效边界 / 反例：</strong>
                  {item.boundaries}
                </div>
              </div>
              <div className="basis-cite">原文出处：{item.citations.join(' · ')}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

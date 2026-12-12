import type { ReactNode } from 'react';

export interface FigureCardProps {
  /** Monospace eyebrow label, e.g. "FIG 01 · THREE-TIER MONEY LEDGER" */
  eyebrow?: string;
  /** Clear figure heading */
  title: string;
  /** Optional concise takeaway / reading guide below the graphic */
  caption?: ReactNode;
  /** Optional source or mathematical formula footnote */
  footnote?: string;
  /** Static SVG diagram(s) or visual comparison graphic */
  children: ReactNode;
}

export function FigureCard({ eyebrow, title, caption, footnote, children }: FigureCardProps) {
  return (
    <figure className="figure-card">
      <div className="figure-header">
        {eyebrow && <span className="figure-eyebrow">{eyebrow}</span>}
        <h3 className="figure-title">{title}</h3>
      </div>
      <div className="figure-canvas">{children}</div>
      {(caption || footnote) && (
        <figcaption className="figure-footer">
          {caption && <div className="figure-caption">{caption}</div>}
          {footnote && <div className="figure-footnote">{footnote}</div>}
        </figcaption>
      )}
    </figure>
  );
}

export function FigureStack({ children }: { children: ReactNode }) {
  return <div className="figure-stack">{children}</div>;
}

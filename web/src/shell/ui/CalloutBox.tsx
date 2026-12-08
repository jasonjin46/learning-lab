import type { ReactNode } from 'react';
import { AlertTriangle, Compass, Lightbulb, ShieldAlert } from 'lucide-react';

interface CalloutBoxProps {
  kind: 'pitfall' | 'intuition' | 'boundary' | 'case';
  title: string;
  children: ReactNode;
}

export function CalloutBox({ kind, title, children }: CalloutBoxProps) {
  const icon =
    kind === 'pitfall' ? (
      <ShieldAlert size={17} />
    ) : kind === 'intuition' ? (
      <Lightbulb size={17} />
    ) : kind === 'boundary' ? (
      <AlertTriangle size={17} />
    ) : (
      <Compass size={17} />
    );

  return (
    <aside className={`callout callout-${kind}`}>
      <div className="callout-title">
        {icon}
        <span>{title}</span>
      </div>
      <div>{children}</div>
    </aside>
  );
}

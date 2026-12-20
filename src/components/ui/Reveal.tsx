import type { ElementType, ReactNode, CSSProperties } from 'react';
import { useInView } from '../../hooks/useInView';

interface Props {
  as?: ElementType;
  className?: string;
  variant?: 'fade-up' | 'clip-reveal' | 'rule-x';
  delay?: number;
  children?: ReactNode;
  style?: CSSProperties;
}

export default function Reveal({ as: Tag = 'div', className = '', variant = 'fade-up', delay = 0, children, style }: Props) {
  const [ref, inView] = useInView<HTMLElement>(0.15, variant === 'clip-reveal');
  return (
    <Tag ref={ref} className={`${variant} ${inView ? 'is-in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms`, ...style }}>
      {children}
    </Tag>
  );
}

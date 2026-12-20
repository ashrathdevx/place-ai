import * as React from 'react';

export interface GooeyLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  primaryColor?: string;
  secondaryColor?: string;
  borderColor?: string;
}

export const GooeyLoader = React.forwardRef<HTMLDivElement, GooeyLoaderProps>(
  ({className, primaryColor, secondaryColor, borderColor, style, ...props}, ref) => {
    const filterId = 'place-goo-' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
    return <div ref={ref} {...props} role="status" aria-label="Loading"
      className={['place-gooey', className].filter(Boolean).join(' ')}
      style={{
        '--gooey-primary-color': primaryColor || '#f87171',
        '--gooey-secondary-color': secondaryColor || '#fca5a5',
        '--gooey-border-color': borderColor || 'var(--page-loader-line)',
        ...style,
      } as React.CSSProperties}>
      <svg className="place-gooey-filter" aria-hidden="true" width="0" height="0">
        <defs>
          <filter id={filterId} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={12} result="blur" />
            <feColorMatrix in="blur" mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 48 -7" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
      <div className="place-gooey-wave" aria-hidden="true" style={{filter: 'url(#' + filterId + ')'}} />
      <span className="place-gooey-label" aria-hidden="true">Loading...</span>
    </div>;
  }
);
GooeyLoader.displayName = 'GooeyLoader';

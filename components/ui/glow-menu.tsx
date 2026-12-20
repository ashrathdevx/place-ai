import type { ComponentPropsWithoutRef } from 'react';
import { placeNavigation } from '../../assets/glass-navigation.js';

interface GlowMenuProps extends ComponentPropsWithoutRef<'nav'> {
  activeUrl?: string;
}

export function GlowMenu({ activeUrl, className, ...props }: GlowMenuProps) {
  return (
    <nav aria-label="Main navigation" {...props} className={['glow-menu', className].filter(Boolean).join(' ')}>
      {placeNavigation.map(([href, label, path]) => (
        <a key={href} href={href} aria-current={activeUrl === href ? 'page' : undefined}>
          {(['front', 'back'] as const).map(side => (
            <span className={`glow-menu__face glow-menu__face--${side}`} key={side}
              aria-hidden={side === 'back' || undefined}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
              <span>{label}</span>
            </span>
          ))}
          {activeUrl === href && <span className="glow-menu__beam" aria-hidden="true" />}
        </a>
      ))}
    </nav>
  );
}

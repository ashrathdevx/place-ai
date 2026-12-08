import { useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  name: string;
  url: string;
  icon: LucideIcon;
}

interface NavBarProps {
  id: string;
  items: NavItem[];
  activeUrl?: string;
  className?: string;
}

export function NavBar({ id, items, activeUrl, className }: NavBarProps) {
  const [previewUrl, setPreviewUrl] = useState<string>();
  const reduced = useReducedMotion();
  const lampUrl = previewUrl ?? activeUrl;

  return (
    <nav id={id} className={['tubelight-nav', className].filter(Boolean).join(' ')}
      aria-label="Main navigation"
      onPointerLeave={() => setPreviewUrl(undefined)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPreviewUrl(undefined);
      }}>
      <LayoutGroup id={id}>
        {items.map(({ name, url, icon: Icon }) => (
          <a key={url} href={url} aria-current={url === activeUrl ? 'page' : undefined}
            onPointerEnter={event => { if (event.pointerType !== 'touch') setPreviewUrl(url); }}
            onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setPreviewUrl(url); }}>
            <Icon className="tubelight-icon" size={18} strokeWidth={2} aria-hidden="true" />
            <span>{name}</span>
            {lampUrl === url && <motion.span className="tubelight-highlight" aria-hidden="true"
              layoutId="lamp" initial={false}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 30 }} />}
          </a>
        ))}
      </LayoutGroup>
    </nav>
  );
}

import { createRoot } from 'react-dom/client';
import { WarpBackground } from './warp-background.tsx';

export function mountTopicWarp(host) {
  if (host.isConnected) createRoot(host).render(<WarpBackground />);
}

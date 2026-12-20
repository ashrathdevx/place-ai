import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { GooeyLoader } from './loader-10.tsx';

export function mountPageLoader(target) {
  const root = createRoot(target);
  flushSync(() => root.render(<GooeyLoader />));
  return () => root.unmount();
}

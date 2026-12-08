import { createRoot } from 'react-dom/client';
import { SkyToggle } from './sky-toggle.tsx';

export function mountSkyToggle(host, controller) {
  const root = createRoot(host);
  root.render(<SkyToggle controller={controller} />);
  return () => root.unmount();
}

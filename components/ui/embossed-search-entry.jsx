import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { EmbossedSearch } from './embossed-search.tsx';

export function mountVisualizerSearch(host, props) {
  if (!host.isConnected) return;
  const root = createRoot(host);
  let key = 0;
  const render = () => root.render(<EmbossedSearch key={key} {...props} />);
  flushSync(render);
  return () => { key += 1; render(); };
}

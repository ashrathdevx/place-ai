import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { CardCarousel } from './card-carousel.tsx';

export function mountLearnCarousel(host, groups, setReady) {
  const root = createRoot(host);
  const render = groups => root.render(<CardCarousel groups={groups} />);
  flushSync(() => render(groups));
  setReady();
  return render;
}

import { createRoot } from 'react-dom/client';
import { PendulumWave } from './PendulumWave.tsx';

export function mountHomePendulumWave(host) {
  createRoot(host).render(
    <PendulumWave numBalls={9} ballRadius={6} width="100%" height="100%" />
  );
}

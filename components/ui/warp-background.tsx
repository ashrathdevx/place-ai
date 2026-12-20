import type { CSSProperties } from 'react';

const walls = ['top', 'right', 'bottom', 'left'] as const;
const colors = ['#2581e9', '#df2e61', '#22aa82', '#eda831', '#26b4da', '#ed6c53'];

export function WarpBackground() {
  return (
    <div className="vw-warp-mask" aria-hidden="true">
      <div className="vw-warp-scene">
        {walls.map((wall, side) => (
          <div className={`vw-warp-plane is-${wall}`} key={wall}>
            {[0, 1, 2].map(index => (
              <i className="vw-warp-beam" key={index} style={{
                '--warp-x': `${[15, 45, 80][(index + side) % 3]}%`,
                '--warp-delay': `${-(side * .39 + index * 1.56)}s`,
                '--warp-duration': `${4.8 + (index + side) % 3 * .7}s`,
                '--warp-length': `${12 + (side + index * 2) % 6}%`,
                '--warp-tint': colors[(side * 2 + index) % colors.length],
              } as CSSProperties} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

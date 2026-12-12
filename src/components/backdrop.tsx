const WIDTH = 1600;
const HEIGHT = 900;
const ROSE = { x: 800, y: 330, radius: 270 };

const round = (value: number) => Math.round(value * 10) / 10;

// * A fixed pseudo-random sequence, so the server draws the same window every time
const noise = (seed: number) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

function glass(x: number, y: number, seed: number) {
  const distance = Math.hypot(x - ROSE.x, (y - ROSE.y) * 1.3) / 900;
  const light = Math.max(0.09, 0.82 - distance + (noise(seed) - 0.5) * 0.28);
  const hue = Math.round((noise(seed + 7) - 0.5) * 30);

  return {
    fill: `oklch(calc(${round(light * 100)}% * var(--depth)) calc(${round(light * 19) / 100} * var(--richness)) calc(var(--hue) + ${hue}))`,
  };
}

function point(radius: number, turn: number) {
  const angle = turn * Math.PI * 2 - Math.PI / 2;
  return `${round(ROSE.x + radius * Math.cos(angle))} ${round(ROSE.y + radius * Math.sin(angle))}`;
}

function sector(inner: number, outer: number, from: number, to: number) {
  return `M${point(outer, from)}A${outer} ${outer} 0 0 1 ${point(outer, to)}L${point(inner, to)}A${inner} ${inner} 0 0 0 ${point(inner, from)}Z`;
}

const rings = [
  { inner: 34, outer: 96, count: 12, offset: 0 },
  { inner: 96, outer: 186, count: 12, offset: 0.5 },
  { inner: 186, outer: ROSE.radius, count: 36, offset: 0 },
];

function Lancet({ x, index }: { x: number; index: number }) {
  const width = 164;
  const top = 40 + Math.abs(index - 4) * 26;
  const arch = `M${x} ${HEIGHT}V${top + 140}Q${x} ${top + 40} ${x + width / 2} ${top}Q${x + width} ${top + 40} ${x + width} ${top + 140}V${HEIGHT}Z`;
  const columns = 4;
  const size = width / columns;

  return (
    <g>
      <clipPath id={`lancet-${index}`}>
        <path d={arch} />
      </clipPath>
      <g clipPath={`url(#lancet-${index})`}>
        {Array.from({ length: columns * 12 }, (_, cell) => {
          const column = cell % columns;
          const row = Math.floor(cell / columns);
          const left = x + column * size;
          const y = top + row * 78 + (column % 2) * 39;
          const seed = index * 100 + cell;

          return (
            <path
              key={cell}
              d={`M${left} ${y}l${size / 2} -20l${size / 2} 20v58l-${size / 2} 20l-${size / 2} -20Z`}
              style={glass(left, y, seed)}
              stroke="#020503"
              strokeWidth="5"
            />
          );
        })}
      </g>
      <path d={arch} fill="none" stroke="#020503" strokeWidth="18" />
    </g>
  );
}

export function Backdrop() {
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="backlight" cx="50%" cy="37%" r="45%">
          <stop
            offset="0%"
            style={{ stopColor: 'oklch(95% 0.12 var(--hue))' }}
            stopOpacity="0.75"
          />
          <stop
            offset="100%"
            style={{ stopColor: 'oklch(60% 0.15 var(--hue))' }}
            stopOpacity="0"
          />
        </radialGradient>
        <radialGradient id="vignette" cx="50%" cy="40%" r="65%">
          <stop offset="35%" stopColor="#020503" stopOpacity="0" />
          <stop offset="100%" stopColor="#020503" stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="42%" stopColor="#020503" stopOpacity="0" />
          <stop offset="68%" stopColor="#020503" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#020503" />
        </linearGradient>
      </defs>

      <rect width={WIDTH} height={HEIGHT} fill="#020503" />
      {Array.from({ length: 9 }, (_, index) => (
        <Lancet key={index} index={index} x={index * 180 - 2} />
      ))}

      <circle cx={ROSE.x} cy={ROSE.y} r={ROSE.radius + 16} fill="#020503" />
      {rings.map(({ inner, outer, count, offset }) =>
        Array.from({ length: count }, (_, index) => (
          <path
            key={`${outer}-${index}`}
            d={sector(
              inner,
              outer,
              (index + offset) / count,
              (index + offset + 1) / count
            )}
            style={glass(ROSE.x, ROSE.y + inner, outer + index)}
            stroke="#020503"
            strokeWidth="9"
          />
        ))
      )}
      {Array.from({ length: 12 }, (_, index) => (
        <path
          key={index}
          d={`M${point(34, index / 12)}L${point(ROSE.radius, index / 12)}`}
          stroke="#020503"
          strokeWidth="14"
        />
      ))}
      {Array.from({ length: 12 }, (_, index) => (
        <path
          key={index}
          d={`M${point(96, index / 12)}Q${point(290, (index + 0.5) / 12)} ${point(96, (index + 1) / 12)}`}
          fill="none"
          stroke="#020503"
          strokeWidth="11"
        />
      ))}
      <circle
        cx={ROSE.x}
        cy={ROSE.y}
        r="34"
        style={{ fill: 'oklch(96% 0.09 var(--hue))' }}
      />

      <rect
        className="backlight"
        width={WIDTH}
        height={HEIGHT}
        fill="url(#backlight)"
        style={{ mixBlendMode: 'screen' }}
      />
      <rect width={WIDTH} height={HEIGHT} fill="url(#vignette)" />
      <rect width={WIDTH} height={HEIGHT} fill="url(#floor)" />

      {Array.from({ length: 40 }, (_, index) => (
        <circle
          key={index}
          className="mote"
          cx={round(noise(index + 1) * WIDTH)}
          cy={round(250 + noise(index + 2) * 650)}
          r={round(0.8 + noise(index + 3) * 1.8)}
          style={{
            fill: 'oklch(92% 0.1 var(--hue))',
            animationDuration: `${round(8 + noise(index + 4) * 12)}s`,
            animationDelay: `-${round(noise(index + 5) * 20)}s`,
          }}
        />
      ))}
    </svg>
  );
}

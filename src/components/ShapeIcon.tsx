interface ShapeIconProps {
  shape: 'triangle' | 'arrow' | 'hex' | 'diamond' | 'cross' | 'bar' | 'circle' | 'square';
  rotation?: number;
  hollow?: boolean;
  color?: string;
  size?: number;
  className?: string;
}

export function ShapeIcon({
  shape,
  rotation = 0,
  hollow = false,
  color = 'currentColor',
  size = 36,
  className = '',
}: ShapeIconProps) {
  const fill = hollow ? 'none' : color;
  const stroke = color;
  const strokeWidth = hollow ? 3.5 : 1.5;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      style={{ transform: `rotate(${rotation}deg)` }}
      aria-hidden="true"
    >
      {shape === 'triangle' && (
        <polygon points="24,8 41,38 7,38" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
      )}
      {shape === 'arrow' && (
        <path
          d="M24 7 L40 25 H30 V41 H18 V25 H8 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'hex' && (
        <polygon
          points="24,6 40,15 40,33 24,42 8,33 8,15"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'diamond' && (
        <polygon points="24,6 42,24 24,42 6,24" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
      )}
      {shape === 'cross' && (
        <path
          d="M18 8 H30 V18 H40 V30 H30 V40 H18 V30 H8 V18 H18 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'bar' && (
        <rect x="8" y="18" width="32" height="12" rx="4" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      )}
      {shape === 'circle' && (
        <circle cx="24" cy="24" r="15" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      )}
      {shape === 'square' && (
        <rect x="10" y="10" width="28" height="28" rx="4" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      )}
    </svg>
  );
}

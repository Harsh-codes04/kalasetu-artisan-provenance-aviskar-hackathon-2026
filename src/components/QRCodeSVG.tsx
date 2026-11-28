import React, { useMemo } from 'react';

interface QRCodeSVGProps {
  value: string;
  size?: number;
  className?: string;
  fgColor?: string;
  bgColor?: string;
  includeBadge?: boolean;
}

export const QRCodeSVG: React.FC<QRCodeSVGProps> = ({
  value,
  size = 200,
  className = '',
  fgColor = '#F59E0B', // Saffron / Gold
  bgColor = '#0B0D12',
  includeBadge = true,
}) => {
  const gridSize = 25; // 25x25 matrix (Version 2 QR standard)

  const matrix = useMemo(() => {
    // Generate deterministic 25x25 matrix
    const grid: boolean[][] = Array.from({ length: gridSize }, () =>
      Array(gridSize).fill(false)
    );

    // 1. Draw 7x7 Finder Patterns
    const drawFinder = (startX: number, startY: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (
            r === 0 ||
            r === 6 ||
            c === 0 ||
            c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          ) {
            grid[startY + r][startX + c] = true;
          } else {
            grid[startY + r][startX + c] = false;
          }
        }
      }
    };

    // Top-Left, Top-Right, Bottom-Left finders
    drawFinder(0, 0);
    drawFinder(gridSize - 7, 0);
    drawFinder(0, gridSize - 7);

    // 2. Timing patterns on row 6 and column 6
    for (let i = 8; i < gridSize - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    // 3. Alignment Pattern (5x5) at row/col 16..20
    const alignX = gridSize - 9;
    const alignY = gridSize - 9;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (
          r === 0 ||
          r === 4 ||
          c === 0 ||
          c === 4 ||
          (r === 2 && c === 2)
        ) {
          grid[alignY + r][alignX + c] = true;
        } else {
          grid[alignY + r][alignX + c] = false;
        }
      }
    }

    // 4. Fill Data Cells using deterministic hash of `value`
    let seed = 0;
    for (let i = 0; i < value.length; i++) {
      seed = (seed * 31 + value.charCodeAt(i)) >>> 0;
    }

    const pseudoRandom = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed >>> 16) / 65536;
    };

    // Reserved regions checker
    const isReserved = (r: number, c: number) => {
      // Finders + separators (8x8 regions)
      if (r < 8 && c < 8) return true;
      if (r < 8 && c >= gridSize - 8) return true;
      if (r >= gridSize - 8 && c < 8) return true;
      // Timing patterns
      if (r === 6 || c === 6) return true;
      // Alignment pattern
      if (r >= alignY && r < alignY + 5 && c >= alignX && c < alignX + 5) return true;
      // Center logo reserve if includeBadge
      if (includeBadge && r >= 10 && r <= 14 && c >= 10 && c <= 14) return true;
      return false;
    };

    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (!isReserved(r, c)) {
          grid[r][c] = pseudoRandom() > 0.48;
        }
      }
    }

    return grid;
  }, [value, includeBadge]);

  const cellSize = size / gridSize;

  return (
    <div
      className={`relative inline-flex items-center justify-center p-2 rounded-xl border border-charcoal-border bg-[#0B0D12] shadow-2xl ${className}`}
      style={{ width: size + 16, height: size + 16 }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="shape-rendering-crispEdges"
      >
        <rect width={size} height={size} fill={bgColor} rx={6} />
        {matrix.map((row, r) =>
          row.map((cell, c) => {
            if (!cell) return null;
            return (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize - 0.2}
                height={cellSize - 0.2}
                fill={fgColor}
                rx={cellSize > 6 ? 0.8 : 0.4}
              />
            );
          })
        )}

        {/* Center KalaSetu Emblem */}
        {includeBadge && (
          <g>
            <rect
              x={10 * cellSize - 2}
              y={10 * cellSize - 2}
              width={5 * cellSize + 4}
              height={5 * cellSize + 4}
              fill="#151922"
              stroke="#F59E0B"
              strokeWidth="1.5"
              rx={4}
            />
            {/* Minimalist Temple / Kalash / Star Vector */}
            <circle
              cx={12.5 * cellSize}
              cy={12.5 * cellSize}
              r={1.5 * cellSize}
              fill="#F59E0B"
              opacity={0.2}
            />
            <path
              d={`M ${12.5 * cellSize} ${10.8 * cellSize} L ${14 * cellSize} ${13.5 * cellSize} L ${11 * cellSize} ${13.5 * cellSize} Z`}
              fill="#F59E0B"
            />
            <circle
              cx={12.5 * cellSize}
              cy={12.3 * cellSize}
              r={0.6 * cellSize}
              fill="#151922"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
export default QRCodeSVG;

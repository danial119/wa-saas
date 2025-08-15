import React, { useState } from 'react';

interface ConnectionProps {
  id?: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  color?: string;
  animated?: boolean;
  label?: string;
  isSelected?: boolean;
  onDelete?: (id: string) => void;
  onRightClick?: (id: string, x: number, y: number) => void;
}

const FlowConnection: React.FC<ConnectionProps> = ({
  id,
  from,
  to,
  color = '#3b82f6',
  animated = false,
  label,
  isSelected = false,
  onDelete,
  onRightClick
}) => {
  const [isHovered, setIsHovered] = useState(false);
  // Calculate control points for bezier curve
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  
  const cp1x = from.x + dx * 0.5;
  const cp1y = from.y;
  const cp2x = to.x - dx * 0.5;
  const cp2y = to.y;

  const pathData = `M ${from.x} ${from.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${to.x} ${to.y}`;

  // Calculate midpoint for label/delete button
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;

  // Get the appropriate marker ID based on color
  const getMarkerId = (color: string) => {
    if (color === '#10b981') return 'arrowhead-green';
    if (color === '#ef4444') return 'arrowhead-red';
    return 'arrowhead-blue';
  };

  return (
    <g>

      {/* Invisible wider path for easier mouse interaction */}
      <path
        d={pathData}
        stroke="transparent"
        strokeWidth="12"
        fill="none"
        style={{ cursor: 'pointer', pointerEvents: 'all' }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onContextMenu={(e) => {
          if (id && onRightClick) {
            e.preventDefault();
            e.stopPropagation();
            onRightClick(id, e.clientX, e.clientY);
          }
        }}
      />

      {/* Visible connection line */}
      <path
        d={pathData}
        stroke={isSelected ? '#ef4444' : isHovered ? '#1d4ed8' : color}
        strokeWidth={isSelected || isHovered ? "3" : "2"}
        fill="none"
        markerEnd={`url(#${getMarkerId(color)})`}
        className={animated ? "flow-line" : ""}
        style={{ pointerEvents: 'none', transition: 'all 0.2s ease' }}
      />

      {/* Connection label */}
      {label && (
        <g>
          <rect
            x={midX - 15}
            y={midY - 8}
            width="30"
            height="16"
            fill="white"
            stroke={color}
            strokeWidth="1"
            rx="3"
            style={{ pointerEvents: 'none' }}
          />
          <text
            x={midX}
            y={midY + 3}
            textAnchor="middle"
            fontSize="10"
            fill={color}
            style={{ pointerEvents: 'none', fontWeight: 'bold' }}
          >
            {label}
          </text>
        </g>
      )}

      {/* Delete button on hover */}
      {(isHovered || isSelected) && id && onDelete && (
        <g>
          <circle
            cx={midX}
            cy={midY}
            r="8"
            fill="#ef4444"
            stroke="white"
            strokeWidth="2"
            style={{ cursor: 'pointer', pointerEvents: 'all' }}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(id);
            }}
          />
          <text
            x={midX}
            y={midY + 3}
            textAnchor="middle"
            fontSize="10"
            fill="white"
            style={{ pointerEvents: 'none', fontWeight: 'bold' }}
          >
            ×
          </text>
        </g>
      )}
    </g>
  );
};

export default FlowConnection;

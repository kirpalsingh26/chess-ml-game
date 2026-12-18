import React from "react";

export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";
export type PieceColor = "w" | "b";

interface ChessPieceProps {
  type: PieceType;
  color: PieceColor;
  className?: string;
  size?: number | string;
}

export const ChessPiece: React.FC<ChessPieceProps> = ({
  type,
  color,
  className = "",
  size = "100%",
}) => {
  const isWhite = color === "w";

  // Luxury Light/White piece colors:
  // - Fill: Cream ivory gradient (#FAF8F5 to #E8E2D5)
  // - Stroke: Deep warm charcoal (#2A2824) with refined hairline thickness
  // - Accents: Soft champagne gold (#B69A65)
  
  // Luxury Dark/Black piece colors:
  // - Fill: Deep obsidian satin (#2A2825 to #1E1D1A)
  // - Stroke: Very dark charcoal / subtle warm highlight (#44403C)
  // - Accents: Muted warm bronze/gold (#C4A873)

  return (
    <svg
      viewBox="0 0 45 45"
      width={size}
      height={size}
      className={`select-none transition-transform duration-200 ${className}`}
      style={{ filter: isWhite ? "drop-shadow(0 2px 3px rgba(34,34,31,0.12))" : "drop-shadow(0 2px 4px rgba(0,0,0,0.22))" }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* White piece gradient */}
        <linearGradient id="whitePieceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#F6F3EB" />
          <stop offset="100%" stopColor="#E5DFD1" />
        </linearGradient>

        {/* Black piece gradient */}
        <linearGradient id="blackPieceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#35332F" />
          <stop offset="60%" stopColor="#252421" />
          <stop offset="100%" stopColor="#181715" />
        </linearGradient>

        {/* Gold accent gradient */}
        <linearGradient id="goldAccentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D8C18E" />
          <stop offset="50%" stopColor="#B69A65" />
          <stop offset="100%" stopColor="#967C4A" />
        </linearGradient>
      </defs>

      {type === "p" && (
        <g
          fill={isWhite ? "url(#whitePieceGrad)" : "url(#blackPieceGrad)"}
          stroke={isWhite ? "#262522" : "#B69A65"}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Pawn Head */}
          <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.95 3.84 2.44 5.03C17.06 27.24 15 29.89 15 33h15c0-3.11-2.06-5.76-3.44-6.97C28.05 24.84 29 23.03 29 21c0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
          {/* Pawn Base */}
          <path d="M12 36c0-1.66 1.34-3 3-3h15c1.66 0 3 1.34 3 3H12z" />
          {/* Subtle accent collar */}
          <path
            d="M17 26.5h11"
            fill="none"
            stroke={isWhite ? "#B69A65" : "#B69A65"}
            strokeWidth="0.9"
            opacity="0.85"
          />
        </g>
      )}

      {type === "r" && (
        <g
          fill={isWhite ? "url(#whitePieceGrad)" : "url(#blackPieceGrad)"}
          stroke={isWhite ? "#262522" : "#B69A65"}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Rook Battlements */}
          <path d="M11 10h4v4h3v-4h4v4h3v-4h4v4h3v-4h4v6.5c0 1.38-1.12 2.5-2.5 2.5H13.5A2.5 2.5 0 0 1 11 16.5V10z" />
          {/* Rook Body */}
          <path d="M14 19l1.5 12h14l1.5-12H14z" />
          {/* Rook Base */}
          <path d="M11 36c0-2.76 2.24-5 5-5h13c2.76 0 5 2.24 5 5H11z" />
          {/* Accent ring */}
          <line
            x1="14"
            y1="19"
            x2="31"
            y2="19"
            stroke={isWhite ? "#B69A65" : "#B69A65"}
            strokeWidth="1"
            opacity="0.9"
          />
        </g>
      )}

      {type === "n" && (
        <g
          fill={isWhite ? "url(#whitePieceGrad)" : "url(#blackPieceGrad)"}
          stroke={isWhite ? "#262522" : "#B69A65"}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Knight Head & Mane */}
          <path d="M22 10c-3.5 0-7 2.5-8 6.5-.5 2 0 4.5 1.5 6.5-1.5 1-3.5 2.5-4 4.5-.5 2 .5 4 2 5 1 .7 2.5 1 4.5.5-1.5 1.5-2 3.5-1.5 5h16c.5-4-.5-8-2-11.5-1.5-3.5-2.5-7.5-1.5-11 1-3.5-.5-5-3.5-5.5-.5-.1-2.5-.5-3.5-.5z" />
          {/* Knight Eye */}
          <circle
            cx="17.5"
            cy="15.5"
            r="1.2"
            fill={isWhite ? "#262522" : "#FFFFFF"}
            stroke="none"
          />
          {/* Knight Base */}
          <path d="M11 36c0-2.2 2-4 4.5-4h14c2.5 0 4.5 1.8 4.5 4H11z" />
          {/* Mane detail */}
          <path
            d="M26 13c1.5 2.5 2 5.5 1.5 8.5"
            fill="none"
            stroke={isWhite ? "#B69A65" : "#B69A65"}
            strokeWidth="1"
            opacity="0.85"
          />
        </g>
      )}

      {type === "b" && (
        <g
          fill={isWhite ? "url(#whitePieceGrad)" : "url(#blackPieceGrad)"}
          stroke={isWhite ? "#262522" : "#B69A65"}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Bishop Finial */}
          <circle cx="22.5" cy="8" r="1.8" fill={isWhite ? "#B69A65" : "#D8C18E"} stroke="none" />
          {/* Bishop Mitre */}
          <path d="M22.5 10c-3.5 0-7 3.5-7 8.5 0 3.5 1.8 6.5 4.5 8 1 2 1.5 3.5 1.5 5.5h2c0-2 .5-3.5 1.5-5.5 2.7-1.5 4.5-4.5 4.5-8 0-5-3.5-8.5-7-8.5z" />
          {/* Mitre Slash */}
          <path
            d="M20 13l5 5M25 13l-5 5"
            fill="none"
            stroke={isWhite ? "#B69A65" : "#B69A65"}
            strokeWidth="1"
            opacity="0.75"
          />
          {/* Base */}
          <path d="M11.5 36c0-2.5 2-4.5 4.5-4.5h13c2.5 0 4.5 2 4.5 4.5h-22z" />
        </g>
      )}

      {type === "q" && (
        <g
          fill={isWhite ? "url(#whitePieceGrad)" : "url(#blackPieceGrad)"}
          stroke={isWhite ? "#262522" : "#B69A65"}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Coronet pearls */}
          <circle cx="12" cy="12" r="1.5" fill={isWhite ? "#B69A65" : "#D8C18E"} stroke="none" />
          <circle cx="17.2" cy="9.5" r="1.5" fill={isWhite ? "#B69A65" : "#D8C18E"} stroke="none" />
          <circle cx="22.5" cy="8" r="1.8" fill={isWhite ? "#B69A65" : "#D8C18E"} stroke="none" />
          <circle cx="27.8" cy="9.5" r="1.5" fill={isWhite ? "#B69A65" : "#D8C18E"} stroke="none" />
          <circle cx="33" cy="12" r="1.5" fill={isWhite ? "#B69A65" : "#D8C18E"} stroke="none" />
          {/* Queen Crown */}
          <path d="M12 14l3.5 10.5h14L33 14l-4 9-6.5-12.5L16 23l-4-9z" />
          {/* Body & Waist */}
          <path d="M15.5 24.5l-1 6.5h16l-1-6.5h-14z" />
          {/* Base */}
          <path d="M10.5 36c0-3 2.5-5 5.5-5h13c3 0 5.5 2 5.5 5h-24z" />
          {/* Waist Band */}
          <line
            x1="15"
            y1="25"
            x2="30"
            y2="25"
            stroke={isWhite ? "#B69A65" : "#B69A65"}
            strokeWidth="1"
            opacity="0.9"
          />
        </g>
      )}

      {type === "k" && (
        <g
          fill={isWhite ? "url(#whitePieceGrad)" : "url(#blackPieceGrad)"}
          stroke={isWhite ? "#262522" : "#B69A65"}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Cross finial */}
          <line x1="22.5" y1="5" x2="22.5" y2="10.5" stroke={isWhite ? "#B69A65" : "#D8C18E"} strokeWidth="1.6" />
          <line x1="20" y1="7.5" x2="25" y2="7.5" stroke={isWhite ? "#B69A65" : "#D8C18E"} strokeWidth="1.6" />
          {/* King Crown */}
          <path d="M22.5 11c-4.5 0-8 3-8 7.5 0 3 2 5.5 4.5 7 1 1.5 1.5 3 1.5 5h4c0-2 .5-3.5 1.5-5 2.5-1.5 4.5-4 4.5-7 0-4.5-3.5-7.5-8-7.5z" />
          {/* Base */}
          <path d="M10.5 36c0-3.2 2.6-5.5 5.8-5.5h12.4c3.2 0 5.8 2.3 5.8 5.5h-24z" />
          {/* Royal circlet */}
          <ellipse
            cx="22.5"
            cy="18.5"
            rx="5.5"
            ry="2"
            fill="none"
            stroke={isWhite ? "#B69A65" : "#B69A65"}
            strokeWidth="0.9"
            opacity="0.8"
          />
        </g>
      )}
    </svg>
  );
};

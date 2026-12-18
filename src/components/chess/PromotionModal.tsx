import React from "react";
import { ChessPiece, PieceType } from "./ChessPiece";
import { sounds } from "@/lib/sounds";

interface PromotionModalProps {
  isOpen: boolean;
  color: "w" | "b";
  onSelectPiece: (piece: PieceType) => void;
  onCancel: () => void;
}

export const PromotionModal: React.FC<PromotionModalProps> = ({
  isOpen,
  color,
  onSelectPiece,
  onCancel,
}) => {
  if (!isOpen) return null;

  const pieces: { type: PieceType; name: string }[] = [
    { type: "q", name: "Queen" },
    { type: "r", name: "Rook" },
    { type: "b", name: "Bishop" },
    { type: "n", name: "Knight" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#22221F]/30 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-white border border-[#E9E6DE] rounded-2xl p-6 shadow-luxury-card text-center">
        <h3 className="font-serif text-lg font-medium text-[#22221F] mb-1">
          Promote Pawn
        </h3>
        <p className="text-xs text-[#85837B] mb-5 font-sans">
          Select an officer to assume command.
        </p>

        <div className="grid grid-cols-4 gap-3 mb-4">
          {pieces.map((item) => (
            <button
              key={item.type}
              onClick={() => {
                sounds.playUiClick();
                onSelectPiece(item.type);
              }}
              className="group flex flex-col items-center p-3 rounded-xl border border-[#E9E6DE] hover:border-[#B69A65] bg-[#F8F7F3] hover:bg-[#FFFFFF] hover:shadow-xs transition-all duration-200"
            >
              <div className="w-12 h-12 flex items-center justify-center transition-transform group-hover:scale-110">
                <ChessPiece type={item.type} color={color} size={42} />
              </div>
              <span className="text-[11px] font-sans font-medium text-[#85837B] group-hover:text-[#22221F] mt-1.5">
                {item.name}
              </span>
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            sounds.playUiClick();
            onCancel();
          }}
          className="text-xs text-[#85837B] hover:text-[#22221F] transition-colors py-1"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

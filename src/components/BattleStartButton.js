import React from "react";

export default function BattleStartButton({ onStart, winner }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <button
        onClick={onStart}
        className="bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-700 hover:to-cyan-600 transition px-5 py-2 rounded font-bold"
      >
        Battle Start
      </button>
      {winner && (
        <div className="text-sm">
          Winner:{" "}
          <span className={winner === "A" ? "text-purple-300 font-semibold" : "text-cyan-300 font-semibold"}>
            Team {winner}
          </span>
        </div>
      )}
    </div>
  );
}

import React from "react";
import VoteBar from "./VoteBar";

export default function LivePoll({ teamA, teamB }) {
  return (
    <div className="card-neon p-4">
      <h3 className="font-bold mb-2">Live Poll</h3>
      <VoteBar a={teamA} b={teamB} />
      <p className="text-gray-400 text-xs mt-2">Updates in real time.</p>
    </div>
  );
}

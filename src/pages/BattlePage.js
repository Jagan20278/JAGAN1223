import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import TeamDisplay3D from "../components/TeamDisplay3D";
import LivePoll from "../components/LivePoll";
import BattleStartButton from "../components/BattleStartButton";
import mockTeams from "../data/mockData";
import { gsap } from "gsap";

export default function BattlePage() {
  const location = useLocation();
  const [vote, setVote] = useState({ teamA: 50, teamB: 50 });
  const [winner, setWinner] = useState(null);
  const containerRef = useRef(null);

  const teams = useMemo(() => {
    // In real app, fetch by location.state.matchId; using mock here
    return mockTeams;
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".team-col", { opacity: 0, y: 24, duration: 0.6, stagger: 0.15, ease: "power3.out" });
      gsap.from(".captain-pill", { scale: 0.9, repeat: -1, yoyo: true, duration: 0.8, ease: "sine.inOut" });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const onVote = (side) => {
    // Normally emit via socket. Here just adjust.
    if (side === "A") {
      const tA = Math.min(100, vote.teamA + 2);
      setVote({ teamA: tA, teamB: 100 - tA });
    } else {
      const tB = Math.min(100, vote.teamB + 2);
      setVote({ teamA: 100 - tB, teamB: tB });
    }
  };

  const startBattle = () => {
    // Decide winner by votes; animate reveal
    const w = vote.teamA === vote.teamB ? (Math.random() < 0.5 ? "A" : "B") : vote.teamA > vote.teamB ? "A" : "B";
    setWinner(w);

    const loseSel = w === "A" ? ".teamB" : ".teamA";
    const winSel  = w === "A" ? ".teamA" : ".teamB";

    gsap.timeline()
      .to(loseSel, { filter: "blur(6px) grayscale(100%)", opacity: 0.3, duration: 0.7, ease: "power2.out" })
      .to(winSel, { scale: 1.03, boxShadow: "0 0 40px rgba(124,58,237,.35)", duration: 0.6 }, "<");
  };

  return (
    <div ref={containerRef} className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div className="team-col teamA">
          <h2 className="text-xl font-bold text-purple-400 mb-2">Team A</h2>
          <TeamDisplay3D team={teams.teamA} />
          <button onClick={() => onVote("A")} className="mt-3 bg-purple-600 hover:bg-purple-700 px-3 py-2 rounded text-sm font-semibold">
            Vote Team A
          </button>
        </div>
        <div className="team-col teamB">
          <h2 className="text-xl font-bold text-cyan-300 mb-2">Team B</h2>
          <TeamDisplay3D team={teams.teamB} />
          <button onClick={() => onVote("B")} className="mt-3 bg-cyan-500 hover:bg-cyan-600 px-3 py-2 rounded text-sm font-semibold">
            Vote Team B
          </button>
        </div>
      </div>

      <LivePoll teamA={vote.teamA} teamB={vote.teamB} />

      <BattleStartButton onStart={startBattle} winner={winner} />
    </div>
  );
}

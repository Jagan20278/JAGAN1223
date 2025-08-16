import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function VoteBar({ a, b }) {
  const aRef = useRef(null);
  const bRef = useRef(null);

  useEffect(() => {
    gsap.to(aRef.current, { width: `${a}%`, duration: 0.6, ease: "power2.out" });
    gsap.to(bRef.current, { width: `${b}%`, duration: 0.6, ease: "power2.out" });
  }, [a, b]);

  return (
    <div className="bg-[#0f1220] rounded overflow-hidden">
      <div className="relative h-5">
        <div ref={aRef} className="absolute left-0 top-0 bottom-0 bg-purple-600" style={{ width: "50%" }} />
        <div ref={bRef} className="absolute right-0 top-0 bottom-0 bg-cyan-500" style={{ width: "50%" }} />
      </div>
      <div className="flex justify-between text-xs text-gray-300 mt-1">
        <span>Team A: {a}%</span>
        <span>Team B: {b}%</span>
      </div>
    </div>
  );
}

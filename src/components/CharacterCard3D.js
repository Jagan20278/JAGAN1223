import React, { useEffect, useRef } from "react";
import clsx from "clsx";
import { gsap } from "gsap";

const ROLE = {
  Captain: { pill: "bg-purple-600 text-white captain-pill", border: "from-purple-600/40 to-cyan-300/40" },
  "Vice Captain": { pill: "bg-blue-500 text-white", border: "from-blue-500/30 to-purple-400/30" },
  Tank: { pill: "bg-red-500 text-white", border: "from-red-500/30 to-rose-400/30" },
  Healer: { pill: "bg-green-500 text-white", border: "from-green-500/30 to-emerald-300/30" },
  Support: { pill: "bg-yellow-400 text-black", border: "from-yellow-400/30 to-amber-300/30" },
};

function Stat({ label, value }) {
  const barRef = useRef(null);
  useEffect(() => {
    gsap.to(barRef.current, { width: `${value}%`, duration: 0.7, ease: "power2.out" });
  }, [value]);
  return (
    <div className="text-xs">
      <div className="flex justify-between">
        <span className="text-gray-300">{label}</span>
        <span className="text-gray-400">{value}</span>
      </div>
      <div className="h-2 bg-[#0f1220] rounded overflow-hidden">
        <div ref={barRef} className="h-full w-0 bg-gradient-to-r from-purple-500 to-cyan-400" />
      </div>
    </div>
  );
}

export default function CharacterCard3D({ character }) {
  const role = ROLE[character.role] || ROLE.Support;
  const cardRef = useRef(null);

  useEffect(() => {
    gsap.from(cardRef.current, { opacity: 0, y: 18, duration: 0.5, ease: "power3.out" });
  }, []);

  return (
    <div ref={cardRef} className="card-neon p-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-bold">{character.name}</h3>
          <p className="text-xs text-gray-400">{character.anime}</p>
        </div>
        <span className={clsx("role-pill", role.pill)}>{character.role}</span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {Object.entries(character.stats).map(([k, v]) => (
          <Stat key={k} label={k} value={v} />
        ))}
      </div>

      <p className="mt-3 text-sm text-cyan-300">
        <span className="text-gray-300">Special: </span>{character.specialAbility}
      </p>
    </div>
  );
}

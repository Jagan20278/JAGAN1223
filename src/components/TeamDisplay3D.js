import React from "react";
import CharacterCard3D from "./CharacterCard3D";

export default function TeamDisplay3D({ team }) {
  return (
    <div className="grid gap-4">
      {team.map((c, i) => (
        <CharacterCard3D key={i} character={c} />
      ))}
    </div>
  );
}

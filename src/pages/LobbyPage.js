import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { useNavigate } from "react-router-dom";

export default function LobbyPage() {
  const { user } = useAuth();
  const socket = useSocket();
  const nav = useNavigate();
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    if (!socket || !user) return;
    socket.emit("join_lobby", { username: user.username });

    const onUpdate = (data) => setPlayers(data.players || []);
    const onStart = (payload) => nav("/battle", { state: { matchId: payload?.matchId } });

    socket.on("lobby_update", onUpdate);
    socket.on("start_match", onStart);
    return () => {
      socket.off("lobby_update", onUpdate);
      socket.off("start_match", onStart);
    };
  }, [socket, user, nav]);

  const requestMatch = () => socket?.emit("request_match");

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="card-neon p-6">
        <h1 className="text-2xl font-bold mb-4">Lobby</h1>
        <ul className="space-y-2">
          {players.map((p, i) => (
            <li key={i} className="flex items-center gap-3 bg-[#0f1220] p-2 rounded">
              <img
                className="w-8 h-8 rounded-full"
                src={"https://api.dicebear.com/9.x/bottts/svg?seed=" + p.username}
              />
              <span className="text-sm">{p.username}</span>
            </li>
          ))}
        </ul>
        <button onClick={requestMatch} className="mt-4 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded font-semibold">
          Find Match
        </button>
      </div>
    </div>
  );
}

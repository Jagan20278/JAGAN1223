import React from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="card-neon p-6 grid sm:grid-cols-[auto,1fr] gap-6 items-center">
        <img
          src={user?.avatar || "https://api.dicebear.com/9.x/bottts/svg?seed=" + user.username}
          alt="avatar"
          className="w-28 h-28 rounded-full bg-[#0f1220]"
        />
        <div>
          <h2 className="text-2xl font-bold">{user.username}</h2>
          <p className="text-gray-300 mt-1">Wins: {user.wins} | Losses: {user.losses}</p>
          <div className="mt-4 flex gap-3">
            <Link to="/lobby" className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded font-semibold">
              Join Lobby
            </Link>
            <Link to="/battle" className="bg-cyan-500 hover:bg-cyan-600 px-4 py-2 rounded font-semibold">
              Quick Battle (Demo)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const loc = useLocation();

  const active = (path) =>
    loc.pathname === path ? "text-white" : "text-gray-300 hover:text-white";

  return (
    <header className="sticky top-0 z-40 bg-[#0b0d16]/80 backdrop-blur border-b border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to={user ? "/profile" : "/"} className="font-extrabold tracking-wide">
          <span className="text-purple-400">Anime</span>
          <span className="text-cyan-300">Battle</span>
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          {user && (
            <>
              <Link className={active("/profile")} to="/profile">Profile</Link>
              <Link className={active("/lobby")} to="/lobby">Lobby</Link>
              <Link className={active("/battle")} to="/battle">Battle</Link>
            </>
          )}
          {!user ? (
            <>
              <Link className={active("/")} to="/">Login</Link>
              <Link className={active("/signup")} to="/signup">Sign up</Link>
            </>
          ) : (
            <button onClick={logout} className="text-gray-300 hover:text-white">Logout</button>
          )}
        </nav>
      </div>
    </header>
  );
}

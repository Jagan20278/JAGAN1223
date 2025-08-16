import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);
export const useSocket = () => useContext(SocketContext);

function createSimulatedSocket() {
  // Very small event emitter to mimic socket.io in dev mode
  const listeners = {};
  const emit = (evt, data) => {
    if (evt === "join_lobby") {
      setTimeout(() => {
        listeners["lobby_update"]?.forEach((cb) =>
          cb({ players: [{ username: data.username }, { username: "RivalPlayer" }] })
        );
      }, 200);
    }
    if (evt === "request_match") {
      setTimeout(() => listeners["start_match"]?.forEach((cb) => cb({ matchId: "demo" })), 800);
    }
    if (evt === "vote") {
      const a = Math.floor(Math.random() * 60) + 20;
      const b = 100 - a;
      listeners["vote_update"]?.forEach((cb) => cb({ teamA: a, teamB: b }));
    }
  };
  return {
    on: (evt, cb) => {
      listeners[evt] = listeners[evt] || [];
      listeners[evt].push(cb);
    },
    off: (evt, cb) => {
      if (!listeners[evt]) return;
      listeners[evt] = listeners[evt].filter((x) => x !== cb);
    },
    emit,
    disconnect: () => {},
  };
}

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const sim = process.env.REACT_APP_SIMULATE_SOCKET === "true"; // ✅ CRA-compatible
  const backendUrl = process.env.REACT_APP_BACKEND_URL; // ✅ CRA-compatible
  const created = useRef(false);

  useEffect(() => {
    if (created.current) return;
    created.current = true;

    console.log("Simulated mode:", sim);
    console.log("Backend URL:", backendUrl);

    if (sim) {
      setSocket(createSimulatedSocket());
      return;
    }

    const s = io(backendUrl, { withCredentials: true });
    setSocket(s);
    return () => s.disconnect();
  }, [sim, backendUrl]);

  const value = useMemo(() => socket, [socket]);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    await signup(form);
    nav("/profile");
  };

  return (
    <div className="min-h-screen grid place-items-center px-4">
      <form onSubmit={submit} className="card-neon w-full max-w-sm p-6 space-y-4">
        <h1 className="text-2xl font-bold text-center">Create Account</h1>
        <input
          className="w-full rounded bg-[#0f1220] border border-gray-700 px-3 py-2"
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm((s) => ({ ...s, username: e.target.value }))}
        />
        <input
          className="w-full rounded bg-[#0f1220] border border-gray-700 px-3 py-2"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
        />
        <input
          type="password"
          className="w-full rounded bg-[#0f1220] border border-gray-700 px-3 py-2"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
        />
        <button className="w-full bg-cyan-500 hover:bg-cyan-600 transition rounded py-2 font-semibold">
          Sign Up
        </button>
        <p className="text-center text-sm text-gray-300">
          Have an account? <Link to="/" className="text-cyan-300">Log in</Link>
        </p>
      </form>
    </div>
  );
}

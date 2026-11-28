import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Auth({ mode }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "player" });
  const [error, setError] = useState("");
  const { login } = useAuth(); const navigate = useNavigate();
  const register = mode === "register";
  async function submit(e) {
    e.preventDefault(); setError("");
    try { const data = await api(`/auth/${mode}`, { method: "POST", body: JSON.stringify(form) }); login(data); navigate("/"); }
    catch (e) { setError(e.message); }
  }
  return <main className="auth card"><h1>{register ? "Create account" : "Welcome back"}</h1>
    <p className="muted">{register ? "Join QuizArena as a host or player." : "Sign in to continue."}</p>
    <form onSubmit={submit}>
      {register && <label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}
      <label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
      <label>Password<input type="password" minLength="6" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
      {register && <label>Account role<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="player">Player (student)</option><option value="host">Host (teacher)</option></select></label>}
      {error && <p className="error">{error}</p>}<button className="primary">{register ? "Register" : "Login"}</button>
    </form><p className="muted">{register ? "Already registered?" : "New here?"} <Link to={register ? "/login" : "/register"}>{register ? "Login" : "Create account"}</Link></p>
  </main>;
}

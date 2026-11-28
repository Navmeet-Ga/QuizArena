import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth(); const [quizzes,setQuizzes]=useState([]); const [title,setTitle]=useState(""); const [description,setDescription]=useState(""); const [code,setCode]=useState(""); const [error,setError]=useState(""); const navigate=useNavigate();
  async function load(){ if(user?.role==="host") setQuizzes(await api("/quizzes")); }
  useEffect(()=>{ load().catch(e=>setError(e.message)); },[]);
  async function create(e){e.preventDefault();try{const q=await api("/quizzes",{method:"POST",body:JSON.stringify({title,description})});setTitle("");setDescription("");navigate(`/quiz/${q._id}`);}catch(e){setError(e.message);}}
  async function createRoom(id){try{const r=await api("/sessions",{method:"POST",body:JSON.stringify({quizId:id})});navigate(`/host/${r.sessionId}?code=${r.code}`);}catch(e){setError(e.message);}}
  async function join(e){e.preventDefault();try{const r=await api("/sessions/join",{method:"POST",body:JSON.stringify({code})});navigate(`/play/${r.sessionId}?code=${r.code}`);}catch(e){setError(e.message);}}
  return <main className="container"><section className="hero"><p className="eyebrow">LIVE LEARNING · REAL-TIME COMPETITION</p><h1>Make learning <span>playful.</span></h1><p>Create a quiz, invite your class, and watch the leaderboard change live.</p></section>
  {error&&<p className="error">{error}</p>}
  {user.role==="host" ? <><div className="section-head"><h2>Your quizzes</h2></div><form className="card create-form" onSubmit={create}><h3>Create a quiz</h3><input placeholder="Quiz title" required value={title} onChange={e=>setTitle(e.target.value)}/><input placeholder="Short description (optional)" value={description} onChange={e=>setDescription(e.target.value)}/><button className="primary">Create quiz</button></form>
  <div className="quiz-grid">{quizzes.map(q=><article className="card quiz-card" key={q._id}><h3>{q.title}</h3><p className="muted">{q.description||"No description yet"}</p><div className="actions"><Link className="button secondary" to={`/quiz/${q._id}`}>Edit questions</Link><button onClick={()=>createRoom(q._id)} className="primary">Host live</button></div></article>)}</div></> :
  <section className="card join-card"><h2>Join a live quiz</h2><p className="muted">Ask your teacher for the six-character room code.</p><form onSubmit={join}><input placeholder="Enter join code" maxLength="6" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} required/><button className="primary">Join room</button></form></section>}
  </main>;
}

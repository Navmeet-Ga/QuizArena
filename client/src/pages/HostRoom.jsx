import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { createSocket } from "../socket";
import { api } from "../api";

export default function HostRoom(){
 const {id}=useParams();const [params]=useSearchParams();const code=params.get("code");const [socket,setSocket]=useState(null);const [players,setPlayers]=useState([]);const [question,setQuestion]=useState(null);const [index,setIndex]=useState(0);const [total,setTotal]=useState(0);const [leaderboard,setLeaderboard]=useState([]);const [analytics,setAnalytics]=useState(null);const [error,setError]=useState("");const [finished,setFinished]=useState(false);
 useEffect(()=>{const s=createSocket();setSocket(s);s.on("connect",()=>s.emit("room:join",{code},r=>{if(r?.error)setError(r.error);}));s.on("room:players",d=>setPlayers(d.players));s.on("question:started",d=>{setQuestion(d.question);setIndex(d.index);setTotal(d.total);setFinished(false);});s.on("leaderboard:update",d=>setLeaderboard(d.leaderboard));s.on("question:ended",d=>setLeaderboard(d.leaderboard));s.on("quiz:finished",d=>{setLeaderboard(d.leaderboard);setFinished(true);setQuestion(null);});return()=>s.disconnect();},[id,code]);
 async function start(){socket.emit("host:start",{sessionId:id},r=>{if(r?.error)setError(r.error);});}
 async function next(){socket.emit("host:next",{sessionId:id},r=>{if(r?.error)setError(r.error);});}
 async function loadAnalytics(){try{setAnalytics(await api(`/sessions/${id}/analytics`));}catch(e){setError(e.message);}}
 useEffect(()=>{if(finished)loadAnalytics();},[finished]);
 return <main className="container"><Link to="/">← Dashboard</Link><div className="room-header"><div><p className="eyebrow">HOST CONTROL ROOM</p><h1>Live session</h1><p className="muted">Share this code with your students.</p></div><div className="code-box"><small>JOIN CODE</small><strong>{code}</strong></div></div>{error&&<p className="error">{error}</p>}
 <div className="two-col"><section className="card"><h2>Question control</h2>{!question&&!finished?<><p className="muted">Room is ready. {players.length} player(s) joined.</p><button className="primary" onClick={start}>Start quiz</button></>:question?<><p className="eyebrow">QUESTION {index+1} OF {total}</p><h3>{question.text}</h3><ul className="host-options">{question.options.map((o,i)=><li key={i}>{o}</li>)}</ul><button className="primary" onClick={next}>End question / Next</button></>:<h3>Quiz completed!</h3>}</section>
 <section className="card"><h2>Players ({players.length})</h2>{players.map((p,i)=><div className="player-row" key={i}><span>{p.name}</span><b>{p.score} pts</b></div>)}</section></div>
 <section className="card"><h2>Live leaderboard</h2>{leaderboard.length?leaderboard.map((p,i)=><div className="leader-row" key={p.userId}><b>#{i+1}</b><span>{p.name}</span><strong>{p.score} pts</strong></div>):<p className="muted">Scores appear here after answers are submitted.</p>}</section>
 {analytics&&<section className="card"><h2>Host analytics</h2><h3>Question-wise accuracy</h3>{analytics.questionStats.map((s,i)=><div className="stat-row" key={i}><span>{i+1}. {s.question}</span><b>{s.correctPercentage}% correct ({s.totalAnswers} answers)</b></div>)}<h3>Top scorers</h3>{analytics.topScorers.map((p,i)=><div className="stat-row" key={i}><span>{i+1}. {p.name}</span><b>{p.score} pts</b></div>)}</section>}
 </main>;
}

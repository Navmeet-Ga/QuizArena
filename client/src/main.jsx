import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Nav from "./components/Nav";
import Protected from "./components/Protected";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import QuizEditor from "./pages/QuizEditor";
import HostRoom from "./pages/HostRoom";
import PlayerRoom from "./pages/PlayerRoom";
import "./style.css";

function Home(){const {user}=useAuth();return user?<Dashboard/>:<main className="container landing"><p className="eyebrow">THE CLASSROOM, REIMAGINED</p><h1>Knowledge meets <span>competition.</span></h1><p>Host a live quiz, invite players with a code, and see scores update in real time.</p><div className="actions"><a className="button primary" href="/register">Get started</a><a className="button secondary" href="/login">Sign in</a></div></main>}
function App(){return <AuthProvider><BrowserRouter><Nav/><Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/><Route path="/quiz/:id" element={<Protected role="host"><QuizEditor/></Protected>}/><Route path="/host/:id" element={<Protected role="host"><HostRoom/></Protected>}/><Route path="/play/:id" element={<Protected role="player"><PlayerRoom/></Protected>}/></Routes></BrowserRouter></AuthProvider>}
ReactDOM.createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);

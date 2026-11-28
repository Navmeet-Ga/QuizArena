import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";

export default function QuizEditor(){
 const {id}=useParams();const [quiz,setQuiz]=useState(null);const [questions,setQuestions]=useState([]);const [form,setForm]=useState({text:"",options:["","","",""],correctIndex:0,points:100});const [error,setError]=useState("");
 async function load(){const d=await api(`/quizzes/${id}`);setQuiz(d.quiz);setQuestions(d.questions);}
 useEffect(()=>{load().catch(e=>setError(e.message));},[id]);
 function setOption(i,v){const options=[...form.options];options[i]=v;setForm({...form,options});}
 async function add(e){e.preventDefault();try{await api(`/quizzes/${id}/questions`,{method:"POST",body:JSON.stringify({...form,options:form.options.filter(x=>x.trim())})});setForm({text:"",options:["","","",""],correctIndex:0,points:100});load();}catch(e){setError(e.message);}}
 async function remove(qid){await api(`/quizzes/${id}/questions/${qid}`,{method:"DELETE"});load();}
 if(!quiz)return <main className="container">{error||"Loading quiz…"}</main>;
 return <main className="container narrow"><Link to="/">← Dashboard</Link><h1>{quiz.title}</h1><p className="muted">Add multiple-choice questions. Select the correct option before saving.</p>{error&&<p className="error">{error}</p>}
 <form className="card" onSubmit={add}><h3>Add question</h3><label>Question<input required value={form.text} onChange={e=>setForm({...form,text:e.target.value})}/></label>
 {form.options.map((o,i)=><label className="option-edit" key={i}><span>Option {i+1}</span><input value={o} onChange={e=>setOption(i,e.target.value)} placeholder={`Answer ${i+1}`}/><input aria-label={`Correct option ${i+1}`} type="radio" name="correct" checked={form.correctIndex===i} onChange={()=>setForm({...form,correctIndex:i})}/><small>Correct</small></label>)}
 <label>Points<input type="number" min="0" value={form.points} onChange={e=>setForm({...form,points:Number(e.target.value)})}/></label><button className="primary">Save question</button></form>
 <h2>Questions ({questions.length})</h2>{questions.map((q,i)=><article className="card question-card" key={q._id}><div><b>{i+1}. {q.text}</b><ol>{q.options.map((o,j)=><li key={j} className={j===q.correctIndex?"correct":""}>{o} {j===q.correctIndex?"✓":""}</li>)}</ol></div><button className="danger small" onClick={()=>remove(q._id)}>Delete</button></article>)}
 </main>;
}

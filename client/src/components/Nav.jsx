import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function Nav() {
  const { user, logout } = useAuth();
  return <header className="nav"><Link className="brand" to="/">QuizArena</Link><nav>
    {user ? <><span>{user.name} · {user.role}</span><button className="small secondary" onClick={logout}>Log out</button></> :
    <><Link to="/login">Login</Link><Link to="/register">Register</Link></>}
  </nav></header>;
}

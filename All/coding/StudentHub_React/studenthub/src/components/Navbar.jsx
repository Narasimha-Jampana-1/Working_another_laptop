import {useNavigate} from 'react-router-dom';
import {usePortal} from '../context/PortalContext.jsx';
export default function Navbar(){const {session,logout}=usePortal();const navigate=useNavigate();return <header className="navbar"><div className="brand"><span className="brand-mark">✦</span> STUDENTHUB</div><div className="actions"><span className="role-tag">{session.role==='admin'?'Administrator':'Student portal'}</span><button className="secondary" onClick={()=>{logout();navigate('/');}}>Logout ↗</button></div></header>;}

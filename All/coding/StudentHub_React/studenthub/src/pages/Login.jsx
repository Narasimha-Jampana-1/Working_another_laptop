import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {usePortal} from '../context/PortalContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
export default function Login(){
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [role,setRole]=useState('student');
 const [error,setError]=useState('');
 const {login}=usePortal(); const navigate=useNavigate();
 function submit(e){e.preventDefault();setError('');try{login(email,password,role);navigate('/'+role);}catch(err){setError(err.message);}}
 function fill(r){setRole(r);setEmail(r+'@example.com');setPassword('demo1234');setError('');}
 return <AuthLayout><div className="auth-card"><p className="eyebrow">MEMBER ACCESS</p><h2>Welcome back.</h2><p className="muted">Sign in to your learning portal.</p><form onSubmit={submit}><label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com"/><label htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Demo password"/><label htmlFor="role">Login as</label><select id="role" value={role} onChange={e=>setRole(e.target.value)}><option value="student">Student</option><option value="admin">Administrator</option></select>{error&&<p role="alert" className="error">{error}</p>}<button className="primary" type="submit">Sign in →</button></form><p className="switch">New student? <Link to="/register">Create account</Link></p><div className="demo"><p>FRONTEND DEMO · Public test credentials</p><div className="actions"><button className="secondary" onClick={()=>fill('student')}>Fill student login</button><button className="secondary" onClick={()=>fill('admin')}>Fill admin login</button></div><small>Password for all demo accounts: demo1234</small></div></div></AuthLayout>;
}

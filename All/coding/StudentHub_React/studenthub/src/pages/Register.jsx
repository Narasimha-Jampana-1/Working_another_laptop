import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {usePortal} from '../context/PortalContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';
export default function Register(){
 const [name,setName]=useState('');const [email,setEmail]=useState('');const [error,setError]=useState('');
 const {register}=usePortal();const navigate=useNavigate();
 function submit(e){e.preventDefault();setError('');try{register(name,email);navigate('/');}catch(err){setError(err.message);}}
 return <AuthLayout><div className="auth-card"><p className="eyebrow">START LEARNING</p><h2>Create an account.</h2><p className="muted">Register as a student to explore your courses.</p><form onSubmit={submit}><label htmlFor="name">Full name</label><input id="name" value={name} onChange={e=>setName(e.target.value)} required placeholder="Your name"/><label htmlFor="email">Email address</label><input id="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com"/><div className="demo">Demo password: <strong>demo1234</strong><br/><small>Do not enter real passwords or personal information.</small></div>{error&&<p role="alert" className="error">{error}</p>}<button className="primary">Create student account →</button></form><p className="switch">Already registered? <Link to="/">Sign in</Link></p></div></AuthLayout>;
}

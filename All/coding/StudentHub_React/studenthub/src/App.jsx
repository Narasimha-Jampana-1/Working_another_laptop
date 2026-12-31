import {BrowserRouter,Routes,Route,Link} from 'react-router-dom';
import {PortalProvider} from './context/PortalContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
export default function App(){return <BrowserRouter><PortalProvider><Routes><Route path="/" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/student" element={<ProtectedRoute role="student"><StudentDashboard/></ProtectedRoute>}/><Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard/></ProtectedRoute>}/><Route path="*" element={<main className="not-found"><h1>404 · Page not found</h1><Link to="/">Return to login</Link></main>}/></Routes></PortalProvider></BrowserRouter>;}

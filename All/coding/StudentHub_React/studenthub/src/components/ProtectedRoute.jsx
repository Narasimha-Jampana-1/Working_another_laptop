import {Navigate} from 'react-router-dom';
import {usePortal} from '../context/PortalContext.jsx';
export default function ProtectedRoute({role,children}){const {session}=usePortal();return session?.role===role?children:<Navigate to="/" replace/>;}

// CSS
import "./App.css";

// React Router
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

// Import pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function App(){

    return(
        <BrowserRouter>

            <Routes>

                <Route path="/" element={<Login/>}/>

                <Route path="/register"
                       element={<Register/>}/>

                <Route path="/student"
                       element={<StudentDashboard/>}/>

                <Route path="/admin"
                       element={<AdminDashboard/>}/>

                <Route path="*"
                       element={<h1>404 - Page Not Found</h1>}/>

            </Routes>

        </BrowserRouter>
    );
}

export default App;
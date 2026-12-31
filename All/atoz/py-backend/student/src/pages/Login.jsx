import {useState} from "react";
import {Link,useNavigate} from "react-router-dom";

function Login(){

    // 1. State management
    const [email,setemail] = useState("");
    const [password,setpassword] = useState("");
    const [role,setrole] = useState("student");

    // 2. Navigation
    const navigate = useNavigate();

    // 3. Form submission
    function logindata(e){

        e.preventDefault();

        if(role === "student"){
            navigate("/student");
        }
        else{
            navigate("/admin");
        }
    }

    // 4. Display UI
    return(
        <div className="login-container">

            <h1>STUDENTHUB</h1>

            <h2>Welcome Back</h2>

            <form onSubmit={logindata}>

                <label htmlFor="email">Email Address</label>

                <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e=>setemail(e.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>

                <input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={e=>setpassword(e.target.value)}
                    required
                />

                <label htmlFor="role">Login As</label>

                <select
                    id="role"
                    value={role}
                    onChange={e=>setrole(e.target.value)}
                >
                    <option value="student">Student</option>

                    <option value="admin">Administrator</option>
                </select>

                <button type="submit">Login</button>

            </form>

            <p>
                New user? <Link to="/register">Create Account</Link>
            </p>

        </div>
    );
}

export default Login;
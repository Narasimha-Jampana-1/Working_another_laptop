import {useState} from "react";
import {Link,useNavigate} from "react-router-dom";

function Register(){

    const [name,setname] = useState("");
    const [email,setemail] = useState("");
    const [password,setpassword] = useState("");

    const navigate = useNavigate();

    function registerdata(e){

        e.preventDefault();

        alert("Registration form submitted");

        navigate("/");
    }

    return(
        <div className="login-container">

            <h1>STUDENTHUB</h1>

            <h2>Create Account</h2>

            <form onSubmit={registerdata}>

                <label htmlFor="name">Full Name</label>
                <input
                    id="name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={e=>setname(e.target.value)}
                    required
                />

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
                    placeholder="Create password"
                    value={password}
                    onChange={e=>setpassword(e.target.value)}
                    minLength={8}
                    required
                />

                <button type="submit">
                    Create Account
                </button>

            </form>

            <p>
                Already have an account?
                {" "}
                <Link to="/">Login</Link>
            </p>

        </div>
    );
}

export default Register;
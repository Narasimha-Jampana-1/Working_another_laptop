import {Link} from "react-router-dom";

function StudentDashboard(){

    return(
        <div className="dashboard">

            <h1>Student Dashboard</h1>

            <h2>Welcome Student</h2>

            <p>Available Courses</p>
            <p>My Courses</p>
            <p>My Profile</p>

            <Link to="/">Logout</Link>

        </div>
    );
}

export default StudentDashboard;
import {Link} from "react-router-dom";

function AdminDashboard(){

    return(
        <div className="dashboard">

            <h1>Administrator Dashboard</h1>

            <h2>Welcome Administrator</h2>

            <p>All Students</p>
            <p>Manage Courses</p>
            <p>Student Enrollments</p>

            <Link to="/">Logout</Link>

        </div>
    );
}

export default AdminDashboard;
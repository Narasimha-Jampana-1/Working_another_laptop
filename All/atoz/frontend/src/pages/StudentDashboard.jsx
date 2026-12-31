import { useState, useEffect } from "react";

import { getStudentProfile } from "../api/authApi";


function StudentDashboard({ user, onLogout }) {

    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    useEffect(() => {

        async function loadProfile() {

            try {

                const data = await getStudentProfile();

                setStudent(data);

            } catch (error) {

                setError(error.message);

            } finally {

                setLoading(false);
            }
        }

        loadProfile();

    }, []);


    return (

        <div>

            <header className="auth-dashboard-header">

                <h1>Student Dashboard</h1>

                <button onClick={onLogout}>
                    Logout
                </button>

            </header>

            <main className="student-profile">

                <h2>Welcome, {student?.name || user.email}</h2>

                {loading && <p>Loading profile...</p>}

                {error && <p className="auth-error">{error}</p>}

                {student && (

                    <div className="dashboard-cards">

                        <div className="dashboard-card">
                            <h3>Student ID</h3>
                            <p>{student.id}</p>
                        </div>

                        <div className="dashboard-card">
                            <h3>Name</h3>
                            <p>{student.name}</p>
                        </div>

                        <div className="dashboard-card">
                            <h3>Age</h3>
                            <p>{student.age}</p>
                        </div>

                        <div className="dashboard-card">
                            <h3>Department</h3>
                            <p>{student.department}</p>
                        </div>

                        <div className="dashboard-card">
                            <h3>Email</h3>
                            <p>{student.email}</p>
                        </div>

                        <div className="dashboard-card">
                            <h3>Role</h3>
                            <p>{user.role}</p>
                        </div>

                    </div>
                )}

            </main>

        </div>
    );
}

export default StudentDashboard;
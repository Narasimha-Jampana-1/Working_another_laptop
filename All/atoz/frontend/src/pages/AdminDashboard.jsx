import StudentManagement from "./StudentManagement";

function AdminDashboard({ user, onLogout }) {

    return (

        <div className="admin-dashboard">

            <header className="auth-dashboard-header">

                <div>
                    <h1>Administrator Dashboard</h1>
                    <p>Welcome, Administrator</p>
                </div>

                <button
                    className="logout-button"
                    onClick={onLogout}
                >
                    Logout
                </button>

            </header>

            <section className="dashboard-cards">

                <div className="dashboard-info-card">
                    <h3>Administrator Account</h3>
                    <p>{user.email}</p>
                </div>

                <div className="dashboard-info-card">
                    <h3>Student Management</h3>
                    <p>Add, Search, Edit and Delete</p>
                </div>

                <div className="dashboard-info-card">
                    <h3>Account Role</h3>
                    <p>{user.role}</p>
                </div>

            </section>

            {/* Existing Student Management System */}

            <main className="admin-content">

                <StudentManagement />

            </main>

        </div>
    );
}

export default AdminDashboard;
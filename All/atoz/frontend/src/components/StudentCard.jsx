function StudentCard({ student, onEdit, onDelete }) {

    return (
        <div className="student-card">

            <div className="student-avatar">
                {student.name.charAt(0).toUpperCase()}
            </div>

            <h3>{student.name}</h3>

            <p>Student ID: {student.id}</p>
            <p>Age: {student.age}</p>
            <p>Department: {student.department}</p>
            <p>Email: {student.email}</p>

            <div className="card-actions">

                <button
                    className="edit-btn"
                    onClick={() => onEdit(student)}
                >
                    Edit
                </button>

                <button
                    className="delete-btn"
                    onClick={() => onDelete(student.id)}
                >
                    Delete
                </button>

            </div>

        </div>
    );
}

export default StudentCard;
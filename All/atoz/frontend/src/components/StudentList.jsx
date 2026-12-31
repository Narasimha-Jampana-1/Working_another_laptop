import StudentCard from "./StudentCard";

function StudentList({ students, onEdit, onDelete, loading }) {

    return (
        <section className="panel">

            <h2>Student Records ({students.length})</h2>

            {loading ? (
                <p>Loading students...</p>
            ) : students.length === 0 ? (
                <p className="empty-message">
                    No student records to display.
                </p>
            ) : (
                <div className="student-grid">

                    {students.map((student) => (
                        <StudentCard
                            key={student.id}
                            student={student}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ))}

                </div>
            )}

        </section>
    );
}

export default StudentList;
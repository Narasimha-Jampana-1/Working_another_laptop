function StudentForm({
    student,
    onChange,
    onSubmit,
    editing,
    onCancel
}) {
    return (
        <section className="panel">

            <h2>{editing ? "Update Student" : "Add Student"}</h2>

            <form onSubmit={onSubmit}>

                <label>Student ID</label>
                <input
                    type="number"
                    name="id"
                    value={student.id}
                    onChange={onChange}
                    placeholder="Enter student ID"
                    min="1"
                    disabled={editing}
                    required
                />

                <label>Student Name</label>
                <input
                    type="text"
                    name="name"
                    value={student.name}
                    onChange={onChange}
                    placeholder="Enter student name"
                    required
                />

                <label>Age</label>
                <input
                    type="number"
                    name="age"
                    value={student.age}
                    onChange={onChange}
                    placeholder="Enter age"
                    min="1"
                    max="120"
                    required
                />

                <label>Department</label>
                <select
                    name="department"
                    value={student.department}
                    onChange={onChange}
                    required
                >
                    <option value="">Select Department</option>
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="EEE">EEE</option>
                    <option value="MECH">MECH</option>
                    <option value="CIVIL">CIVIL</option>
                    <option value="IT">IT</option>
                </select>

                <label>Email</label>
                <input
                    type="email"
                    name="email"
                    value={student.email}
                    onChange={onChange}
                    placeholder="Enter email"
                    required
                />

                <button type="submit" className="primary-btn">
                    {editing ? "Update Student" : "Save Student"}
                </button>

                {editing && (
                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>
                )}

            </form>
        </section>
    );
}

export default StudentForm;
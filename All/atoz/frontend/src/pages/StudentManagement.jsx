// 1. IMPORT CSS

import "../App.css";


// 2. IMPORT REACT HOOKS

import { useState, useEffect } from "react";


// 3. IMPORT COMPONENTS

import Navbar from "../components/Navbar";
import StudentForm from "../components/StudentForm";
import SearchBar from "../components/SearchBar";
import StudentList from "../components/StudentList";
import Footer from "../components/Footer";


// 4. IMPORT BACKEND APIs

import {
    getAllStudents,
    getStudentById,
    addStudent,
    updateStudent,
    deleteStudent
} from "../api/studentApi";


// 5. INITIAL STUDENT FORM

const initialStudent = {
    id: "",
    name: "",
    age: "",
    department: "",
    email: ""
};


// 6. MAIN APPLICATION

function StudentManagement() {

    // STATE MANAGEMENT

    const [students, setStudents] = useState([]);

    const [student, setStudent] = useState(initialStudent);

    const [message, setMessage] = useState("");

    const [loading, setLoading] = useState(false);

    const [editing, setEditing] = useState(false);

    const [backendStatus, setBackendStatus] = useState(false);


// 7. LOAD ALL STUDENTS

    async function loadStudents() {

        setLoading(true);

        try {

            const data = await getAllStudents();

            setStudents(data);

            setBackendStatus(true);

            setMessage("");

        } catch (error) {

            setBackendStatus(false);

            setMessage("Unable to connect to backend.");

        } finally {

            setLoading(false);
        }
    }


// 8. LOAD STUDENTS ON PAGE START

    useEffect(() => {

        loadStudents();

    }, []);


// 9. HANDLE FORM INPUT

    function handleChange(event) {

        const { name, value } = event.target;

        setStudent(previous => ({
            ...previous,
            [name]: value
        }));
    }


// 10. SAVE OR UPDATE STUDENT

    async function handleSubmit(event) {

        event.preventDefault();

        const studentData = {
            ...student,
            id: Number(student.id),
            age: Number(student.age)
        };

        try {

            if (editing) {

                await updateStudent(student.id, studentData);

            } else {

                await addStudent(studentData);
            }

            setStudent(initialStudent);

            setEditing(false);

            await loadStudents();

            if (editing) {
                setMessage("Student updated successfully.");
            } else {
                setMessage("Student saved successfully.");
            }

        } catch (error) {

            if (error.status === 409) {

                setMessage("Student ID already exists.");

            } else {

                setMessage("Unable to save student. Check backend.");
            }
        }
    }


// 11. SEARCH STUDENT

    async function handleSearch(id) {

        setLoading(true);

        try {

            const data = await getStudentById(id);

            setStudents([data]);

            setBackendStatus(true);

            setMessage("Student found successfully.");

        } catch (error) {

            setStudents([]);

            if (error.status === 404) {

                setMessage("Student not found in database.");

            } else {

                setMessage("Unable to search student.");
            }

        } finally {

            setLoading(false);
        }
    }


// 12. EDIT STUDENT

    function handleEdit(selectedStudent) {

        setStudent(selectedStudent);

        setEditing(true);

        setMessage("Editing student details.");
    }


// 13. CANCEL EDIT

    function handleCancel() {

        setStudent(initialStudent);

        setEditing(false);

        setMessage("");
    }


// 14. DELETE STUDENT

    async function handleDelete(id) {

        const confirmed = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmed) return;

        try {

            await deleteStudent(id);

            if (editing && student.id === id) {
                handleCancel();
            }

            await loadStudents();

            setMessage("Student deleted successfully.");

        } catch (error) {

            setMessage("Unable to delete student.");
        }
    }


// 15. WEBSITE UI

    return (

        <div className="app">

            <Navbar />

            <main className="container">

                <div className="status-bar">

                    <span>Backend Status:</span>

                    <span className={
                        backendStatus ? "online" : "offline"
                    }>
                        {backendStatus ? "Connected" : "Disconnected"}
                    </span>

                    <button
                        className="secondary-btn"
                        onClick={loadStudents}
                    >
                        Refresh
                    </button>

                </div>

                {message && (
                    <div className="message">
                        {message}
                    </div>
                )}

                <div className="dashboard">

                    <StudentForm
                        student={student}
                        onChange={handleChange}
                        onSubmit={handleSubmit}
                        editing={editing}
                        onCancel={handleCancel}
                    />

                    <div className="records-section">

                        <SearchBar
                            onSearch={handleSearch}
                            onShowAll={loadStudents}
                        />

                        <StudentList
                            students={students}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            loading={loading}
                        />

                    </div>

                </div>

            </main>

            <Footer />

        </div>
    );
}

export default StudentManagement;
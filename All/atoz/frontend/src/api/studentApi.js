import { apiRequest } from "./authApi";


// GET ALL STUDENTS

export function getAllStudents() {
    return apiRequest("/students");
}


// GET STUDENT BY ID

export function getStudentById(id) {
    return apiRequest(`/students/${id}`);
}


// CREATE STUDENT

export function addStudent(student) {
    return apiRequest("/students", "POST", student);
}


// UPDATE STUDENT

export function updateStudent(id, student) {
    return apiRequest(`/students/${id}`, "PUT", student);
}


// DELETE STUDENT

export function deleteStudent(id) {
    return apiRequest(`/students/${id}`, "DELETE");
}
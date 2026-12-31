package com.studentmanagement.model;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {

    // 1. USER ID

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // 2. LOGIN EMAIL

    @Column(nullable = false, unique = true, length = 255)
    private String email;


    // 3. HASHED PASSWORD

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;


    // 4. USER ROLE

    @Column(nullable = false, length = 20)
    private String role;


    // 5. LINKED STUDENT ID

    @Column(name = "student_id", unique = true)
    private Long studentId;


    // 6. CONSTRUCTOR

    public User() {
    }


    // 7. GETTERS AND SETTERS

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }
}
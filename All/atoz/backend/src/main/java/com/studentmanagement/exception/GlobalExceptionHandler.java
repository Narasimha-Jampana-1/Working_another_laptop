package com.studentmanagement.exception;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.dao.DataIntegrityViolationException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleError(
            ResponseStatusException ex) {

        return ResponseEntity
            .status(ex.getStatusCode())
            .body(Map.of(
                "message",
                ex.getReason() == null
                    ? "Request failed"
                    : ex.getReason()
            ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(
            MethodArgumentNotValidException ex) {

        String message = ex.getBindingResult()
            .getFieldErrors()
            .stream()
            .map(error ->
                error.getField() + ": " +
                error.getDefaultMessage())
            .findFirst()
            .orElse("Invalid student details");

        return ResponseEntity
            .badRequest()
            .body(Map.of("message", message));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleConflict(
            DataIntegrityViolationException ex) {

        return ResponseEntity
            .status(409)
            .body(Map.of(
                "message",
                "Student data conflicts with existing records"
            ));
    }
}

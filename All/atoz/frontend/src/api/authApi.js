// 1. BACKEND URL

const BASE_URL = "http://localhost:8000/api";


// 2. TOKEN MANAGEMENT

export function getToken() {
    return sessionStorage.getItem("access_token");
}

export function saveToken(token) {
    sessionStorage.setItem("access_token", token);
}

export function clearToken() {
    sessionStorage.removeItem("access_token");
}


// 3. COMMON API FUNCTION

export async function apiRequest(path, method = "GET", body) {

    const headers = {};

    const token = getToken();

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body === undefined
            ? undefined
            : JSON.stringify(body)
    });

    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {

        const message = typeof data.detail === "string"
            ? data.detail
            : "Request failed";

        const error = new Error(message);

        error.response = {
            status: response.status,
            data: { ...data, message }
        };

        if (response.status === 401 && path !== "/auth/login") {
            clearToken();
            window.dispatchEvent(new Event("auth-expired"));
        }

        throw error;
    }

    return data;
}


// 4. LOGIN API

export async function login(email, password) {

    return apiRequest("/auth/login", "POST", {
        email,
        password
    });
}


// 5. CURRENT USER

export function getCurrentUser() {
    return apiRequest("/auth/me");
}


// 6. STUDENT PROFILE

export function getStudentProfile() {
    return apiRequest("/auth/profile");
}


// 7. LOGOUT

export function logout() {
    return apiRequest("/auth/logout", "POST");
}
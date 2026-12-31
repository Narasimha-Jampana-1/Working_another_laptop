// Backend URL (.env lo VITE_API_URL unte adi lekapothe http://localhost:8000 use chesthundi)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'


// FastAPI backend ki JSON request pampi, vachina JSON response ni return chese common function
export async function apiRequest(path, options = {}) {
  // Backend URL + endpoint path kalipi fetch request pampisthunnam (ex: http://localhost:8000/api/login)
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      // Manam pampinche data JSON format lo undi ani backend ki chepthunnam
      'Content-Type': 'application/json',
      ...options.headers, // Extra headers emaina unte ikkada add avuthayi
    },
    ...options, // method (POST, GET, DELETE), body lanti options ikkada pass avuthayi
  })


  // Backend nundi vachina response ni JSON loki convert chesthunnam (error vasthe null isthundi)
  const data = await response.json().catch(() => null)

  // Response success (200-299) kakapothe, backend pampina error message ni throw chesthunnam
  if (!response.ok) {
    throw new Error(data?.detail || `Request failed with status ${response.status}`)
  }

  // Anni correct ga unte backend nundi vachina data ni return chesthunnam
  return data
}
# ⚡ SnapURL — Simple URL Shortener

A backend URL shortener built with **Express.js** and **SQLite**, with a complete frontend UI.

---

## 🛠 Tech Stack

| Layer    | Technology           |
|----------|----------------------|
| Backend  | Node.js + Express.js |
| Database | SQLite (via sqlite3) |
| Frontend | HTML + CSS + JS      |
| ID Gen   | nanoid               |

---

## 📁 Project Structure

```
url-shortener/
├── server.js          ← Main backend server
├── package.json       ← Dependencies
├── .gitignore
├── urls.db            ← Auto-created SQLite database
└── public/
    ├── index.html     ← Frontend UI
    └── 404.html       ← 404 page
```

---

## 🚀 Setup & Run

### 1. Install Node.js
Download from https://nodejs.org (v18+ recommended)

### 2. Clone / Download this project
```bash
git clone https://github.com/YOUR_USERNAME/CodeAlpha_URLShortener
cd CodeAlpha_URLShortener
```

### 3. Install dependencies
```bash
npm install
```

### 4. Start the server
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

### 5. Open in browser
```
http://localhost:3000
```

---

## 📡 API Endpoints

### POST `/api/shorten`
Shorten a URL.

**Request Body:**
```json
{
  "originalUrl": "https://www.example.com/very/long/url",
  "customCode": "my-link"   // optional
}
```

**Response:**
```json
{
  "shortCode": "my-link",
  "shortUrl": "http://localhost:3000/my-link",
  "originalUrl": "https://www.example.com/very/long/url",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

---

### GET `/:code`
Redirects to the original URL.

Example: `http://localhost:3000/my-link` → redirects to original URL.

---

### GET `/api/urls`
Returns the last 20 shortened URLs.

---

### GET `/api/stats/:code`
Returns details and click count for a short code.

---

### DELETE `/api/urls/:code`
Deletes a short URL.

---

## ✅ Features

- ✅ Shorten any valid URL
- ✅ Custom short codes (optional)
- ✅ Auto-redirect on short URL visit
- ✅ Click tracking
- ✅ Delete URLs
- ✅ Beautiful frontend UI
- ✅ SQLite database (no setup needed)
- ✅ 404 page for invalid short codes

---

*Built for CodeAlpha Backend Development Internship — Task 1*
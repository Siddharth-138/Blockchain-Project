# SkyGuard DAO - Startup Guide

## Available Batch Files

### 1. **start_all.bat** ⭐ RECOMMENDED
**Starts both Backend and Frontend in separate windows**

```bash
start_all.bat
```

**What it does:**
- Launches backend on http://localhost:5000
- Launches frontend on http://localhost:5173
- Opens both in separate command windows
- Easy to manage and stop both servers

**Best for:** Development and testing

---

### 2. **start_backend.bat**
**Starts only the Flask Backend Server**

```bash
start_backend.bat
```

**What it does:**
- Checks Python installation
- Installs Python dependencies
- Generates dummy blockchain data
- Starts Flask API on port 5000

**Best for:** Backend-only development or API testing

---

### 3. **start_frontend.bat**
**Starts only the Vite Frontend Development Server**

```bash
start_frontend.bat
```

**What it does:**
- Checks Node.js installation
- Installs npm dependencies
- Starts Vite dev server on port 5173
- Hot module reloading enabled

**Best for:** Frontend-only development

---

## Quick Start (Recommended)

### Option 1: Run Everything at Once
```bash
start_all.bat
```
✅ Opens 2 windows
✅ Backend starts first, frontend waits 3 seconds
✅ Both servers run simultaneously
✅ Best for development

### Option 2: Run Components Separately
```bash
start_backend.bat
```
Wait for it to start, then in another terminal:
```bash
start_frontend.bat
```

---

## Server Addresses

| Component | URL | Port |
|-----------|-----|------|
| **Frontend** | http://localhost:5173 | 5173 |
| **Backend API** | http://localhost:5000 | 5000 |
| **API Docs** (if enabled) | http://localhost:5000/api | 5000 |

---

## Stopping the Servers

### From Command Windows
- **Close the window** or press `Ctrl + C` in each terminal

### From Code
- Both batch files have `pause` at the end, so just close the window

---

## Troubleshooting

### "Python is not installed"
- Install Python from https://www.python.org/downloads/
- Make sure to check "Add Python to PATH" during installation
- Restart your terminal after installing

### "Node.js is not installed"
- Install Node.js from https://nodejs.org/
- Choose the LTS (Long Term Support) version
- Restart your terminal after installing

### Port Already in Use
- **Port 5000 in use:** Another app is using it. Close that app or change backend port in `backend/config/config.py`
- **Port 5173 in use:** Change in `frontend/vite.config.js`

### Dependencies Failed to Install
- Delete `node_modules` folder and `package-lock.json` from frontend
- Delete Python venv if it exists
- Run the batch file again

### Frontend shows "Cannot connect to backend"
- Make sure backend is running on port 5000 first
- Check frontend console (F12) for exact error
- Verify `VITE_API_URL` is set correctly in `.env` or defaults to `http://localhost:5000/api`

---

## For Development

### Edit Code While Running
✅ Both servers support **hot reload**
- Edit frontend files → changes appear instantly
- Edit backend files → restart `start_backend.bat` (or use auto-reload extension)

### Testing
- Login with test account:
  - Email: `test1@example.com`
  - Password: `password`

---

## Environment Variables

### Backend (.env or config.py)
```
FLASK_ENV=development
FLASK_PORT=5000
DATABASE_PATH=./backend
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

---

## File Locations

```
SkyGuard DAO/
├── start_all.bat          ← Start everything
├── start_backend.bat      ← Start only backend
├── start_frontend.bat     ← Start only frontend
├── backend/
│   ├── api/
│   │   └── app.py         ← Main Flask app
│   └── requirements.txt    ← Python dependencies
└── frontend/
    ├── src/
    │   └── App.jsx        ← Main React component
    └── package.json       ← Node dependencies
```

---

## Key Resources

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Flask, Python
- **Database:** JSON files (prototype)
- **Blockchain:** Smart contracts in Python

---

## Next Steps

1. Run `start_all.bat`
2. Wait for both servers to start
3. Open http://localhost:5173 in your browser
4. Login with test account (test1@example.com / password)
5. Explore the platform!

---

**Happy coding! 🚀**

$ErrorActionPreference = 'Stop'

Write-Host "--- Backend Setup Script ---" -ForegroundColor Cyan

# 1. Detect Python
$py = $null

# Try explicit 'python' command
if (Get-Command python -ErrorAction SilentlyContinue) {
    $py = "python"
}
# Try explicit 'python3' command
elseif (Get-Command python3 -ErrorAction SilentlyContinue) {
    $py = "python3"
}
# Try 'py' launcher (check if it actually works)
else {
    try {
        $test = py --version 2>&1
        if ($LASTEXITCODE -eq 0) {
            $py = "py"
        }
    } catch {}
}

# Try explicit paths if PATH search failed
if (-not $py) {
    $candidates = @(
        "C:\Users\ANJANI KUMAR\AppData\Local\Programs\Python\Python311\python.exe",
        "C:\Users\ANJANI KUMAR\AppData\Local\Programs\Python\Python312\python.exe",
        "C:\Users\ANJANI KUMAR\AppData\Local\Programs\Python\Python313\python.exe",
        "C:\Python313\python.exe",
        "C:\Program Files\Python313\python.exe",
        "C:\Program Files\Python312\python.exe"
    )
    foreach ($path in $candidates) {
        if (Test-Path $path) {
            $py = $path
            break
        }
    }
}

if (-not $py) {
    Write-Host "ERROR: Python not found in PATH or standard locations." -ForegroundColor Red
    Write-Host "Please install Python 3.11+ from https://www.python.org/downloads/"
    Write-Host "Make sure to check 'Add Python to PATH' during installation."
    exit 1
}

Write-Host "Using Python command: $py" -ForegroundColor Green

# 2. Setup Virtual Environment
$venvPath = Join-Path $PSScriptRoot "venv"
if (-not (Test-Path $venvPath)) {
    Write-Host "Creating virtual environment at $venvPath..."
    if ($py -eq "py") {
        py -m venv venv
    } else {
        & $py -m venv venv
    }
} else {
    Write-Host "Virtual environment already exists."
}

# 3. Determine Venv Executable
$venvPy = Join-Path $venvPath "Scripts\python.exe"
if (-not (Test-Path $venvPy)) {
    # On non-Windows or weird layouts, might be bin/python
    $venvPy = Join-Path $venvPath "bin\python"
}

if (-not (Test-Path $venvPy)) {
    Write-Host "ERROR: Could not locate python in venv at $venvPy" -ForegroundColor Red
    exit 1
}

# 4. Install Dependencies
Write-Host "Installing dependencies..."
& $venvPy -m pip install -r requirements.txt

# 5. Run Server
Write-Host "Starting Uvicorn Server..." -ForegroundColor Green
& $venvPy -m uvicorn app.main:app --reload --port 8000

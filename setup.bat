@echo off
REM Django Setup Script for HR Leave Management System (Windows)
REM This script helps set up the application from scratch

echo.
echo ================================
echo HR Leave Management - Setup Script
echo ================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Python is not installed or not in PATH.
    echo Please install Python 3.9 or higher from https://www.python.org/
    pause
    exit /b 1
)

echo OK: Python found
for /f "tokens=*" %%i in ('python --version') do set PYTHON_VERSION=%%i
echo %PYTHON_VERSION%
echo.

REM Step 1: Create virtual environment
echo Step 1: Creating virtual environment...
if exist "venv" (
    echo Virtual environment already exists. Skipping...
) else (
    python -m venv venv
    echo OK: Virtual environment created
)

REM Step 2: Activate virtual environment
echo.
echo Step 2: Activating virtual environment...
call venv\Scripts\activate.bat
echo OK: Virtual environment activated

REM Step 3: Upgrade pip
echo.
echo Step 3: Upgrading pip...
python -m pip install --upgrade pip -q
echo OK: Pip upgraded

REM Step 4: Install requirements
echo.
echo Step 4: Installing dependencies...
pip install -r requirements.txt -q
echo OK: Dependencies installed

REM Step 5: Run migrations
echo.
echo Step 5: Running database migrations...
python manage.py makemigrations
python manage.py migrate
echo OK: Database migrations completed

REM Step 6: Create superuser
echo.
echo Step 6: Creating superuser...
echo You'll be prompted to create an admin account.
python manage.py createsuperuser

REM Step 7: Collect static files
echo.
echo Step 7: Collecting static files...
python manage.py collectstatic --noinput -q
echo OK: Static files collected

REM Step 8: Create sample data (optional)
echo.
echo Step 8: Would you like to create sample data? (y/n)
set /p sample_data="Enter choice: "
if /i "%sample_data%"=="y" (
    python manage.py shell < setup_data.py
)

echo.
echo ================================
echo Setup completed!
echo ================================
echo.
echo To start the development server, run:
echo   python manage.py runserver
echo.
echo Then visit: http://localhost:8000
echo Admin panel: http://localhost:8000/admin
echo.
pause

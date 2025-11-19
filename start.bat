@echo off
title Settlement Calculator Server
color 0A

echo ================================================
echo    MBDS Calculator
echo    Starting Local Development Server...
echo ================================================
echo.

REM Find PHP executable
set PHP_PATH=
if exist "C:\xampp\php\php.exe" (
    set PHP_PATH=C:\xampp\php\php.exe
) else if exist "C:\php\php.exe" (
    set PHP_PATH=C:\php\php.exe
) else (
    where php >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        set PHP_PATH=php
    )
)

if "%PHP_PATH%"=="" (
    echo ERROR: PHP not found!
    echo.
    echo Please install XAMPP from: https://www.apachefriends.org/
    echo Then run this script again.
    echo.
    pause
    exit /b 1
)

echo [OK] PHP found
echo.

REM Check if MySQL/MariaDB is running
echo Checking MySQL connection...
"%PHP_PATH%" -r "try { new PDO('mysql:host=localhost', 'root', ''); echo '[OK] MySQL is running'; } catch(Exception $e) { echo '[ERROR] MySQL not running'; exit(1); }"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Please start MySQL from XAMPP Control Panel first!
    echo Then run this script again.
    echo.
    echo TIP: If database is not set up yet, run INSTALL.bat instead
    echo.
    pause
    exit /b 1
)

echo.

REM Check if database exists
echo Checking database...
"%PHP_PATH%" -r "try { new PDO('mysql:host=localhost;dbname=settlement_calculator', 'root', ''); echo '[OK] Database ready'; } catch(Exception $e) { echo '[WARNING] Database not found'; exit(1); }"
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Database not set up yet!
    echo.
    echo Please run INSTALL.bat first to set up the database.
    echo.
    pause
    exit /b 1
)

echo.
echo ================================================
echo    Server starting on http://localhost:8080
echo ================================================
echo.
echo Login credentials:
echo   Admin: admin / admin123
echo   Staff: staff1 / admin123
echo.
echo Opening browser in 3 seconds...
echo Press Ctrl+C to stop the server
echo ================================================
echo.

REM Wait 3 seconds then open browser
start /B timeout /t 3 /nobreak >nul 2>&1 && start http://localhost:8080/public_html/

REM Start PHP built-in server from project root
cd /d "%~dp0"
"%PHP_PATH%" -S localhost:8080 router.php

REM This line only runs when server stops
echo.
echo Server stopped.
pause
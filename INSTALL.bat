@echo off
title Settlement Calculator - Complete Setup & Launch
color 0B

echo ================================================
echo    MBDS CALCULATOR
echo    Complete Installation and Launch
echo ================================================
echo.

REM Find PHP
set PHP_PATH=
if exist "C:\xampp\php\php.exe" (
    set PHP_PATH=C:\xampp\php\php.exe
    echo [OK] Found PHP: C:\xampp\php\php.exe
) else (
    where php >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        set PHP_PATH=php
        echo [OK] Found PHP in system PATH
    )
)

if "%PHP_PATH%"=="" (
    echo [ERROR] PHP not found!
    echo.
    echo Please install XAMPP from: https://www.apachefriends.org/
    echo.
    pause
    exit /b 1
)

echo.
echo ================================================
echo    Step 1: Checking MySQL Connection
echo ================================================
echo.

"%PHP_PATH%" -r "try { $pdo = new PDO('mysql:host=localhost', 'root', ''); echo 'MySQL connection: OK'; } catch(Exception $e) { echo 'ERROR: ' . $e->getMessage(); exit(1); }"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Cannot connect to MySQL!
    echo.
    echo Please:
    echo 1. Open XAMPP Control Panel
    echo 2. Click "Start" on MySQL
    echo 3. Wait for it to turn green
    echo 4. Run this script again
    echo.
    pause
    exit /b 1
)

echo.
echo ================================================
echo    Step 2: Checking Database
echo ================================================
echo.

REM Check if database exists
"%PHP_PATH%" -r "try { $pdo = new PDO('mysql:host=localhost;dbname=settlement_calculator', 'root', ''); echo 'Database exists: OK'; exit(0); } catch(Exception $e) { exit(1); }"

if %ERRORLEVEL% NEQ 0 (
    echo Database not found. Creating database...
    echo.

    REM Find MySQL executable
    set MYSQL_PATH=
    if exist "C:\xampp\mysql\bin\mysql.exe" (
        set MYSQL_PATH=C:\xampp\mysql\bin\mysql.exe
    ) else (
        where mysql >nul 2>&1
        if %ERRORLEVEL% EQU 0 (
            set MYSQL_PATH=mysql
        )
    )

    if "%MYSQL_PATH%"=="" (
        echo [ERROR] MySQL command not found!
        pause
        exit /b 1
    )

    cd /d "%~dp0"
    "%MYSQL_PATH%" -u root -h localhost < "database\schema.sql"

    if %ERRORLEVEL% EQU 0 (
        echo [OK] Database created successfully!
        echo [OK] Sample data imported!
    ) else (
        echo [ERROR] Failed to create database!
        pause
        exit /b 1
    )
) else (
    echo [OK] Database already exists
)

echo.
echo ================================================
echo    Step 3: Checking Database Tables
echo ================================================
echo.

"%PHP_PATH%" -r "$pdo = new PDO('mysql:host=localhost;dbname=settlement_calculator', 'root', ''); $tables = $pdo->query('SHOW TABLES')->fetchAll(); echo count($tables) . ' tables found: OK';"

echo.
echo ================================================
echo    Step 4: Starting Application Server
echo ================================================
echo.
echo Server URL: http://localhost:8080/public_html/
echo.
echo Login credentials:
echo   Admin: admin / admin123
echo   Staff: staff1 / admin123
echo.
echo ================================================
echo.
echo Opening browser in 3 seconds...
echo Press Ctrl+C to stop the server
echo.
echo ================================================
echo.

REM Open browser after 3 seconds
start /B timeout /t 3 /nobreak >nul && start http://localhost:8080/public_html/

REM Start PHP server
cd /d "%~dp0"
"%PHP_PATH%" -S localhost:8080 router.php

echo.
echo Server stopped.
pause

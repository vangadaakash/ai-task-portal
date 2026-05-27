@echo off
REM ============================================
REM Script to Build and Run AuraTask Application
REM ============================================

echo.
echo ====================================
echo   AuraTask - Task Portal Application
echo ====================================
echo.

REM Check if Maven is installed
mvn --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Maven is not installed or not in PATH
    echo Please install Maven from https://maven.apache.org/
    pause
    exit /b 1
)

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Java is not installed or not in PATH
    echo Please install Java 17+ from https://www.oracle.com/java/technologies/javase/jdk17-archive-downloads.html
    pause
    exit /b 1
)

echo [1/3] Cleaning previous builds...
call mvn clean

echo.
echo [2/3] Building application (skipping tests)...
call mvn package -DskipTests

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo [3/3] Starting application...
echo.
echo ====================================
echo Application will be available at:
echo http://localhost:8080
echo.
echo Swagger UI:
echo http://localhost:8080/swagger-ui.html
echo ====================================
echo.

call mvn spring-boot:run

pause

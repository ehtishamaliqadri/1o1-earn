@echo off
setlocal
set SCRIPT_DIR=%~dp0
set WRAPPER_JAR=%SCRIPT_DIR%gradle\wrapper\gradle-wrapper.jar

if exist "%WRAPPER_JAR%" (
  java -Xmx2048m -jar "%WRAPPER_JAR%" %*
  exit /b %ERRORLEVEL%
)

where gradle >nul 2>nul
if %ERRORLEVEL% equ 0 (
  gradle -p "%SCRIPT_DIR%" wrapper --gradle-version 8.9
  if exist "%WRAPPER_JAR%" (
    java -Xmx2048m -jar "%WRAPPER_JAR%" %*
    exit /b %ERRORLEVEL%
  )
  gradle -p "%SCRIPT_DIR%" %*
  exit /b %ERRORLEVEL%
)

echo Error: Open the android\ folder in Android Studio or install JDK 17 + Gradle 8.9 + Android SDK 35.
exit /b 1

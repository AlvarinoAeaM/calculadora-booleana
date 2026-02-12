@echo off
REM Script para aplicar la solución a la Calculadora Booleana
REM Autor: Asistente Claude
REM Fecha: 30 de diciembre de 2025

echo ========================================
echo   APLICAR SOLUCION - CALCULADORA BOOLEANA
echo ========================================
echo.

REM Verificar si existe el archivo corregido
if not exist "script_fixed.js" (
    echo [ERROR] No se encuentra script_fixed.js
    echo Por favor, asegurate de ejecutar este script en la carpeta del proyecto.
    pause
    exit /b 1
)

REM Verificar si existe el archivo original
if not exist "script.js" (
    echo [ERROR] No se encuentra script.js
    echo No hay nada que reparar.
    pause
    exit /b 1
)

echo [1/4] Creando copia de seguridad...
copy script.js script.js.backup >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Backup creado: script.js.backup
) else (
    echo [ERROR] No se pudo crear el backup
    pause
    exit /b 1
)

echo.
echo [2/4] Verificando archivo corregido...
if exist "script_fixed.js" (
    echo [OK] Archivo corregido encontrado
) else (
    echo [ERROR] No se encuentra script_fixed.js
    pause
    exit /b 1
)

echo.
echo [3/4] Reemplazando archivo...
copy /Y script_fixed.js script.js >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Archivo reemplazado exitosamente
) else (
    echo [ERROR] No se pudo reemplazar el archivo
    echo Restaurando backup...
    copy /Y script.js.backup script.js >nul 2>&1
    pause
    exit /b 1
)

echo.
echo [4/4] Verificando integridad...
if exist "script.js" (
    echo [OK] Verificacion completada
) else (
    echo [ERROR] Archivo no encontrado despues del reemplazo
    pause
    exit /b 1
)

echo.
echo ========================================
echo   SOLUCION APLICADA EXITOSAMENTE
echo ========================================
echo.
echo Los siguientes cambios se realizaron:
echo   - Copia de seguridad: script.js.backup
echo   - Archivo corregido aplicado: script.js
echo.
echo Proximos pasos:
echo   1. Abre tu navegador
echo   2. Carga la calculadora (index.html)
echo   3. Presiona Ctrl + Shift + R para limpiar cache
echo   4. Prueba con una expresion logica
echo.
echo Si algo sale mal, restaura el backup con:
echo   copy script.js.backup script.js
echo.
echo ========================================

pause

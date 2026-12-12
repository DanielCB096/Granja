@echo off
rem Pide una tarea libre por consola y abre Junie
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Iniciar-Juine.ps1" -Preguntar -EnEstaVentana

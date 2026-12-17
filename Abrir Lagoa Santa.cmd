@echo off
setlocal
cd /d "%~dp0"
if exist "output\Lagoa-Santa.html" (
  start "" "output\Lagoa-Santa.html"
  exit /b
)
where.exe node.exe >nul 2>&1
if errorlevel 1 (
  echo Instale o Node.js 22.13 ou mais recente para gerar o mapa portatil.
  pause
  exit /b 1
)
if not exist node_modules\vite\bin\vite.js (
  call npm ci
  if errorlevel 1 goto erro
)
call npm run portable
if errorlevel 1 goto erro
start "" "output\Lagoa-Santa.html"
exit /b
:erro
echo A compilacao falhou. Confira a mensagem acima.
pause
exit /b 1

@echo off
title KANAF POS Server
cd /d "%~dp0"
echo Starting KANAF POS Hub Server (Database: kanaf-data.json)...
node server.js
pause

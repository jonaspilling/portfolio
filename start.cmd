@echo off
rem Startet die Seite lokal (die Demos brauchen einen Webserver) und oeffnet den Browser
cd /d "%~dp0"
start "" http://127.0.0.1:8080/
node tools\serve.mjs . 8080

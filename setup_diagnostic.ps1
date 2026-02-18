Write-Host "--- Diagnóstico de Entorno ---"
Write-Host "OS: $($PSVersionTable.OS)"
Write-Host "Shell: PowerShell $($PSVersionTable.PSVersion)"
Write-Host "Python version:"
python --version
Write-Host "VIRTUAL_ENV: $env:VIRTUAL_ENV"
Write-Host "Cotejando si 'uv' está instalado..."
try { uv --version } catch { Write-Host "uv no encontrado" }

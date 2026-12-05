# Laboratorio local NODICA: configurar roles, sin guardar secretos ni modificar archivos.
$ErrorActionPreference = 'Stop'

if (-not (Test-Path '.\.venv\Scripts\python.exe')) {
    throw 'Ejecuta este script desde NODICA-APP\services\api, con .venv instalado.'
}
if (-not $env:NODICA_DEMO_TOKEN) {
    throw 'Falta NODICA_DEMO_TOKEN. Configura el mismo token local de Vite antes de continuar.'
}

$env:NODICA_ALLOW_EXTERNAL_LLM = 'true'
$env:NODICA_PRIMARY_PROVIDER = 'groq'
$env:NODICA_PRIMARY_BASE_URL = 'https://api.groq.com/openai/v1'
$env:NODICA_PRIMARY_MODEL = 'qwen/qwen3.8-27b'
$env:NODICA_PRIMARY_MAX_OUTPUT_TOKENS = '600'
$env:NODICA_PRIMARY_BUDGET_TOKENS = '12000'

$env:NODICA_SECURITY_PROVIDER = 'groq'
$env:NODICA_SECURITY_BASE_URL = 'https://api.groq.com/openai/v1'
$env:NODICA_SECURITY_MODEL = 'openai/gpt-oss-120b'
$env:NODICA_SECURITY_MAX_OUTPUT_TOKENS = '450'
$env:NODICA_SECURITY_BUDGET_TOKENS = '12000'

$env:NODICA_QUALITY_PROVIDER = 'groq'
$env:NODICA_QUALITY_BASE_URL = 'https://api.groq.com/openai/v1'
$env:NODICA_QUALITY_MODEL = 'openai/gpt-oss-20b'
$env:NODICA_QUALITY_MAX_OUTPUT_TOKENS = '450'
$env:NODICA_QUALITY_BUDGET_TOKENS = '12000'

Write-Host 'NODICA: configura las claves de Groq por separado. No las compartas ni las pongas entre comillas en el comando.'
Write-Host 'Varias claves de la misma cuenta NO aumentan su cuota gratuita.'

foreach ($role in @('PRIMARY','SECURITY','QUALITY')) {
    $secureKey = Read-Host -Prompt ("Pega la API key de Groq para el agente " + $role) -AsSecureString
    $plainKey = [System.Net.NetworkCredential]::new('', $secureKey).Password
    if ([string]::IsNullOrWhiteSpace($plainKey)) {
        throw "No se configuro ninguna clave para el agente $role."
    }
    Set-Item -Path ("Env:NODICA_" + $role + '_API_KEY') -Value $plainKey.Trim()
    Remove-Variable plainKey,secureKey -ErrorAction SilentlyContinue
    Write-Host ("Agente " + $role + ': configurado sin mostrar credenciales.')
}

Write-Host 'Los tres agentes estan configurados; inicia FastAPI en esta misma ventana.'
Write-Host 'No se han realizado llamadas externas ni consumido tokens aun.'

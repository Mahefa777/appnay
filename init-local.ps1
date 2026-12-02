param(
    [string]$Database = 'centre_medical_salama'
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root 'SalamaBack'

Write-Host "==> Sauvegarde locale de MySQL: $Database"
$stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$backup = Join-Path $root "backup_${Database}_${stamp}.sql"
& mysqldump -u root --single-transaction --routines --triggers $Database > $backup

Push-Location $backend
try {
    php artisan optimize:clear
    php artisan storage:link --force
    php artisan migrate --force
    php artisan db:seed --class=Database\Seeders\SuperAdminSeeder --force
    php artisan config:clear
    php artisan route:clear
    Write-Host "==> Initialisation locale terminée"
    Write-Host "Sauvegarde: $backup"
}
finally {
    Pop-Location
}

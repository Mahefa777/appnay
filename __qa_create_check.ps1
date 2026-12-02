Set-Location 'c:\laragon\www\salama'
$values = @{}
Get-Content 'SalamaBack\.env' | Where-Object { $_ -match '^SUPERADMIN_(EMAIL|PASSWORD)=' } | ForEach-Object {
    $p = $_ -split '=', 2
    $values[$p[0]] = $p[1].Trim().Trim('"')
}
$base = 'http://127.0.0.1:8000/api'
$login = Invoke-RestMethod -Uri "$base/auth/login" -Method Post -ContentType 'application/json' -Body (@{email=$values['SUPERADMIN_EMAIL'];password=$values['SUPERADMIN_PASSWORD']} | ConvertTo-Json)
$token = $login.data.token
$suffix = Get-Date -Format 'HHmmss'
$email = "qa.e$suffix@test.mg"
$password = "QATest!$suffix"
$headers = @{ Authorization = "Bearer $token" }
$body = @{ nom="Etablissement QA $suffix"; email=$email; telephone='0340000000'; adresse='Adresse QA'; ville='Antananarivo'; admin_nom='QA'; admin_prenom='Admin'; admin_email=$email; admin_password=$password } | ConvertTo-Json
try {
    $created = Invoke-RestMethod -Uri "$base/admin/etablissements" -Method Post -Headers $headers -ContentType 'application/json' -Body $body
    $id = $created.data.id
    $etabLogin = Invoke-RestMethod -Uri "$base/etablissement/login" -Method Post -ContentType 'application/json' -Body (@{email=$email;password=$password} | ConvertTo-Json)
    $etabToken = $etabLogin.token
    $etabId = $etabLogin.etablissement.id
    $personnelHeaders = @{ Authorization="Bearer $etabToken"; 'X-Etablissement-Id'=([string]$etabId) }
    $personnel = Invoke-RestMethod -Uri "$base/personnel/login" -Method Post -Headers $personnelHeaders -ContentType 'application/json' -Body (@{etablissement_id=$etabId;nom_complet='QA Admin';password=$password} | ConvertTo-Json)
    Write-Output (@{created=($null -ne $id); etabLogin=($null -ne $etabToken); personnelLogin=($null -ne $personnel.token); id=$id} | ConvertTo-Json -Compress)
} catch {
    Write-Output (@{created=$false; message=$_.ErrorDetails.Message} | ConvertTo-Json -Compress)
}

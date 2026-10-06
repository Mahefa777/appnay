# Audit QA - jetons de test lus en base (lecture seule)
# Ne pas commiter. Usage : audit-2026-10-04
$ErrorActionPreference = 'Stop'

$back = 'D:\www\Rossini\SalamaBack'
$api  = 'http://127.0.0.1:8000/api'

# ---- Jetons de l'etablissement de test QA (id=9) lus via artisan ----
$etabId = 9
Push-Location $back
$tokJson = php artisan tinker --execute="echo json_encode(['etab'=>\App\Models\Etablissement::find(9)->token_permanent,'med'=>\App\Models\Personnel::where('etablissement_id',9)->where('poste','medecin')->where('is_active',1)->value('api_token'),'adm'=>\App\Models\Personnel::where('etablissement_id',9)->where('poste','admin')->where('is_active',1)->value('api_token')]);" 2>$null
Pop-Location
$tok = $tokJson | ConvertFrom-Json
$etabToken = $tok.etab; $medecinToken = $tok.med; $adminToken = $tok.adm

function Show([string]$label, [string]$url, [hashtable]$headers = @{}, [string]$method = 'GET', $body = $null) {
    $h = @{}
    foreach ($k in $headers.Keys) { $h[$k] = $headers[$k] }
    try {
        $p = @{
            Uri = $url; Method = $method; Headers = $h; TimeoutSec = 30
            SkipHttpErrorCheck = $true
        }
        if ($body -ne $null) {
            $p.Body = (ConvertTo-Json $body -Depth 8); $p.ContentType = 'application/json'
        }
        $r = Invoke-WebRequest @p
        $len = $r.Content.Length
        $snippet = $r.Content.Substring(0, [Math]::Min(220, $len))
        Write-Host ("[{0}] {1,-52} -> {2}  ({3}o)  {4}" -f $r.StatusCode, $label, $r.StatusCode, $len, $snippet)
    } catch {
        Write-Host ("[ERR] {0,-52} -> {1}" -f $label, $_.Exception.Message)
    }
}

Write-Host "=== A. ACCES ANONYME (aucun jeton) ===" -ForegroundColor Cyan
foreach ($e in @('patients','consultations','medicines','dashboard/stats','registre-pf','stats/overview','billing/catalog','admin/parametres','admin/utilisateurs','personnel','notifications','platform/info','materiel')) {
    Show "GET /$e" "$api/$e"
}

Write-Host "`n=== B. FAUX JETON + EN-TETE X-Etablissement-Id (tentative de contournement) ===" -ForegroundColor Cyan
Show "GET /patients  X-Etablissement-Id:1 + faux jeton" "$api/patients" @{ 'X-Etablissement-Id'='1'; 'Authorization'='Bearer jeton-bidon-123' }
Show "GET /patients  X-Etablissement-Id:5 + faux jeton" "$api/patients" @{ 'X-Etablissement-Id'='5'; 'Authorization'='Bearer jeton-bidon-123' }
Show "GET /patients  X-Etablissement-Id:5 (entete seul)" "$api/patients" @{ 'X-Etablissement-Id'='5' }
Show "GET /dashboard/stats  X-Etablissement-Id:5" "$api/dashboard/stats" @{ 'X-Etablissement-Id'='5' }
Show "GET /admin/parametres  X-Etablissement-Id:5" "$api/admin/parametres" @{ 'X-Etablissement-Id'='5' }

Write-Host "`n=== C. JETON VALIDE QA (etablissement 9) ===" -ForegroundColor Cyan
if (-not $etabToken) { Write-Host "  (pas de token_permanent pour l'etablissement QA)" -ForegroundColor Yellow }
$etabH = @{}
if ($etabToken) { $etabH['Authorization'] = "Bearer $etabToken"; $etabH['X-Etablissement-Id'] = '9' }
foreach ($e in @('patients','consultations','medicines','dashboard/stats','registre-pf','stats/overview','notifications','etablissement/modules')) {
    Show "GET /$e" "$api/$e" $etabH
}
Show "GET /patients  jeton QA + X-Etablissement-Id:1 (traversee)" "$api/patients" @{ 'Authorization'="Bearer $etabToken"; 'X-Etablissement-Id'='1' }

Write-Host "`n=== D. JETON PERSONNEL (medecin QA / admin QA) ===" -ForegroundColor Cyan
if ($medecinToken) {
  $medH = @{ 'Authorization'="Bearer $medecinToken"; 'X-Personnel-Token'=$medecinToken }
  Show "GET /personnel/me" "$api/personnel/me" $medH
  Show "GET /admin/parametres (medecin)" "$api/admin/parametres" $medH
  Show "GET /billing/catalog (medecin)" "$api/billing/catalog" $medH
  Show "GET /admin/utilisateurs (medecin)" "$api/admin/utilisateurs" $medH
  Show "GET /financial-audit-logs (medecin)" "$api/financial-audit-logs" $medH
  Show "GET /admin/transactions (medecin)" "$api/admin/transactions" $medH
  Show "GET /patients" "$api/patients" $medH
} else { Write-Host "  (pas de jeton personnel medecin actif)" -ForegroundColor Yellow }
if ($adminToken) {
  $admH = @{ 'Authorization'="Bearer $adminToken"; 'X-Personnel-Token'=$adminToken }
  Show "GET /admin/parametres (admin)" "$api/admin/parametres" $admH
  Show "GET /admin/utilisateurs (admin)" "$api/admin/utilisateurs" $admH
  Show "GET /billing/catalog (admin)" "$api/billing/catalog" $admH
  Show "GET /financial-audit-logs (admin)" "$api/financial-audit-logs" $admH
} else { Write-Host "  (pas de jeton personnel admin actif)" -ForegroundColor Yellow }

Write-Host "`n=== E. CORS origine non listee ===" -ForegroundColor Cyan
try {
  $r = Invoke-WebRequest -Uri "$api/patients" -Headers @{ 'Origin'='https://site-malveillant.example' } -SkipHttpErrorCheck -TimeoutSec 20
  Write-Host ("status={0} ACAO='{1}' ACAC='{2}'" -f $r.StatusCode, $r.Headers['Access-Control-Allow-Origin'], $r.Headers['Access-Control-Allow-Credentials'])
} catch { Write-Host "ERREUR: $($_.Exception.Message)" }
try {
  $r2 = Invoke-WebRequest -Uri "$api/patients" -Headers @{ 'Origin'='http://localhost:5173' } -SkipHttpErrorCheck -TimeoutSec 20
  Write-Host ("origine autorisee -> status={0} ACAO='{1}'" -f $r2.StatusCode, $r2.Headers['Access-Control-Allow-Origin'])
} catch { Write-Host "ERREUR: $($_.Exception.Message)" }
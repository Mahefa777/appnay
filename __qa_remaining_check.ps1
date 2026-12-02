Set-Location 'c:\laragon\www\salama'
$envValues = @{}
Get-Content 'SalamaBack\.env' | Where-Object { $_ -match '^SUPERADMIN_(EMAIL|PASSWORD)=' } | ForEach-Object {
    $p = $_ -split '=', 2
    $envValues[$p[0]] = $p[1].Trim().Trim('"')
}
$base = 'http://127.0.0.1:8000/api'
function InvokeApi($method, $path, $headers = @{}, $body = $null) {
    try {
        $params = @{ Uri="$base$path"; Method=$method; Headers=$headers; ErrorAction='Stop' }
        if ($null -ne $body) { $params.ContentType='application/json'; $params.Body=(($body | ConvertTo-Json -Depth 10)) }
        $r = Invoke-RestMethod @params
        return @{status=200;data=$r}
    } catch {
        $code = $_.Exception.Response.StatusCode.value__
        $detail = ''
        try { $detail = ($_.ErrorDetails.Message | ConvertFrom-Json).message } catch {}
        return @{status=$code;data=$detail}
    }
}
$login = InvokeApi 'Post' '/auth/login' @{} @{email=$envValues['SUPERADMIN_EMAIL'];password=$envValues['SUPERADMIN_PASSWORD']}
$superToken = $login.data.data.token
$superHeaders = @{Authorization="Bearer $superToken"}
$suffix = Get-Date -Format 'HHmmss'
$email = "qa.remaining.$suffix@test.mg"
$password = "QATest!$suffix"
$createBody = @{nom="QA Remaining $suffix";email=$email;telephone='0340000000';adresse='Adresse QA';ville='Antananarivo';admin_nom='QA';admin_prenom='Administrateur';admin_email=$email;admin_password=$password}
$create = InvokeApi 'Post' '/admin/etablissements' $superHeaders $createBody
$etabId = $create.data.data.id
if (-not $etabId) { Write-Output (@{phase='create';status=$create.status;message=$create.data}|ConvertTo-Json -Compress); exit }
$etabLogin = InvokeApi 'Post' '/etablissement/login' @{} @{email=$email;password=$password}
$etabToken = $etabLogin.data.token
$headers = @{Authorization="Bearer $etabToken";'X-Etablissement-Id'=([string]$etabId)}
$adminLogin = InvokeApi 'Post' '/personnel/login' $headers @{etablissement_id=$etabId;nom_complet='Administrateur QA';password=$password}
$adminToken = $adminLogin.data.token
$adminHeaders = @{Authorization="Bearer $adminToken";'X-Etablissement-Id'=([string]$etabId)}

$roleResults=@()
foreach($role in @('medecin','infirmier','pharmacien')){
    $name = "${role}QA"
    $regBody=@{etablissement_id=$etabId;nom=$name.ToUpper();prenom='Test';poste=$role;password=$password;password_confirmation=$password}
    $reg=InvokeApi 'Post' '/personnel/register' $headers $regBody
    $loginRole=InvokeApi 'Post' '/personnel/login' $headers @{etablissement_id=$etabId;nom_complet="Test $($name.ToUpper())";password=$password}
    $roleResults += @{role=$role;registerStatus=$reg.status;loginStatus=$loginRole.status}
}

$patientBody=@{nom="PATIENT";prenom="QA$suffix";sexe='M';age=30;phone="03400$suffix"}
$patientCreate=InvokeApi 'Post' '/patients' $adminHeaders $patientBody
$patientId=$patientCreate.data.data.patient.id
if(-not $patientId){$patientId=$patientCreate.data.data.id}

$rdvStatus=$null;$rdvId=$null;$rdvVisible=$false
if($patientId){
    $doctor=$roleResults | Where-Object {$_.role -eq 'medecin'}
    $doctorLogin=InvokeApi 'Post' '/personnel/login' $headers @{etablissement_id=$etabId;nom_complet='Test MEDECINQA';password=$password}
    $doctorId=$doctorLogin.data.personnel.id
    if($doctorId){
        $rdvBody=@{id_patient=$patientId;id_utilisateur=$doctorId;date_rdv=(Get-Date).AddDays(1).ToString('yyyy-MM-dd');heure_rdv='10:30';motif="QA RDV $suffix";statut='planifié'}
        $rdv=InvokeApi 'Post' '/rdv' $adminHeaders $rdvBody
        $rdvStatus=$rdv.status;$rdvId=$rdv.data.data.id
        $list=InvokeApi 'Get' '/rdv' $adminHeaders
        $rdvVisible=(($list.data.data|ConvertTo-Json -Compress).Contains("QA RDV $suffix"))
    }
}

$medRoleLogin=InvokeApi 'Post' '/personnel/login' $headers @{etablissement_id=$etabId;nom_complet='Test MEDECINQA';password=$password}
$medToken=$medRoleLogin.data.token
$medHeaders=@{Authorization="Bearer $medToken";'X-Etablissement-Id'=([string]$etabId)}
$medParamsStatus=(InvokeApi 'Get' '/admin/parametres' $medHeaders).status
$medUpdateStatus=(InvokeApi 'Put' '/admin/parametres' $medHeaders @{ville='INTERDIT'}).status
$crossStatus=(InvokeApi 'Get' '/patients' @{Authorization="Bearer $medToken";'X-Etablissement-Id'='1'}).status

$anPatient=(InvokeApi 'Get' '/patients' @{'X-Etablissement-Id'=([string]$etabId)}).status
$anConsult=(InvokeApi 'Get' '/consultations' @{'X-Etablissement-Id'=([string]$etabId)}).status
$anDash=(InvokeApi 'Get' '/dashboard/stats' @{'X-Etablissement-Id'=([string]$etabId)}).status

$deletePreview=InvokeApi 'Delete' "/admin/etablissements/$etabId" $superHeaders $null
$deleteConfirmed=InvokeApi 'Delete' "/admin/etablissements/$etabId?confirm=true" $superHeaders $null

Write-Output (@{
  etabId=$etabId
  roles=$roleResults
  patientStatus=$patientCreate.status
  rdvStatus=$rdvStatus
  rdvVisible=$rdvVisible
  rdvId=$rdvId
  doctorParamsReadStatus=$medParamsStatus
  doctorParamsUpdateStatus=$medUpdateStatus
  crossEtablissementStatus=$crossStatus
  anonymousPatientsStatus=$anPatient
  anonymousConsultationsStatus=$anConsult
  anonymousDashboardStatus=$anDash
  deletePreviewStatus=$deletePreview.status
  deleteConfirmedStatus=$deleteConfirmed.status
}|ConvertTo-Json -Depth 8 -Compress)

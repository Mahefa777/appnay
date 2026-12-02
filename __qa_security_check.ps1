Set-Location 'c:\laragon\www\salama'
$base='http://127.0.0.1:8000/api'
function Check($name,$method,$path,$headers=@{},$body=$null) {
  try {
    $params=@{Uri="$base$path";Method=$method;Headers=$headers}
    if($body){$params.ContentType='application/json';$params.Body=($body|ConvertTo-Json)}
    $r=Invoke-WebRequest @params -ErrorAction Stop
    Write-Output ("$name=$($r.StatusCode)")
  } catch {
    $code=$_.Exception.Response.StatusCode.value__
    Write-Output ("$name=$code")
  }
}
Check 'anonymous_patients' Get '/patients' @{'X-Etablissement-Id'= '1'}
Check 'anonymous_consultations' Get '/consultations' @{'X-Etablissement-Id'= '1'}
Check 'anonymous_dashboard' Get '/dashboard/stats' @{'X-Etablissement-Id'= '1'}
Check 'legitimate_origin_patients' Get '/patients' @{'Origin'= 'http://localhost:3000'}
Check 'malicious_origin_patients' Get '/patients' @{'Origin'= 'https://site-malveillant.example'}
Check 'platform_info' Get '/platform/info' 
Check 'consultations_static_route' Get '/consultations/by-date' @{}
Check 'medicine_static_route' Get '/medicines/stock-alerts' @{}

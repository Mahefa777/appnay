$base='http://127.0.0.1:8000/api'
function CheckRest($name,$path,$headers=@{}) {
  try {$r=Invoke-RestMethod -Uri "$base$path" -Method Get -Headers $headers -ErrorAction Stop; Write-Output "$name=200"} catch {$code=$_.Exception.Response.StatusCode.value__; Write-Output "$name=$code"}
}
CheckRest 'anonymous_patients' '/patients' @{'X-Etablissement-Id'= '1'}
CheckRest 'anonymous_dashboard' '/dashboard/stats' @{'X-Etablissement-Id'= '1'}
CheckRest 'legitimate_origin' '/platform/info' @{'Origin'= 'http://localhost:3000'}
CheckRest 'malicious_origin' '/platform/info' @{'Origin'= 'https://site-malveillant.example'}
CheckRest 'consultations_static_route' '/consultations/by-date' @{}
CheckRest 'medicines_static_route' '/medicines/stock-alerts' @{}

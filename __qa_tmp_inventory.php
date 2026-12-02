<?php
require __DIR__.'/SalamaBack/vendor/autoload.php';
$app = require __DIR__.'/SalamaBack/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
echo json_encode([
  'etabs' => App\Models\Etablissement::select('id','nom','email')->limit(20)->get()->toArray(),
  'users' => App\Models\User::select('id','name','email','role')->limit(30)->get()->toArray(),
  'personnel' => App\Models\Personnel::limit(40)->get()->toArray(),
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

$env=[];
foreach(file(__DIR__.'/SalamaBack/.env', FILE_IGNORE_NEW_LINES|FILE_SKIP_EMPTY_LINES) as $line){
  if(str_starts_with(trim($line),'#')||!str_contains($line,'=')) continue;
  [$k,$v]=explode('=',trim($line),2); $env[$k]=trim($v,"\"'");
}
$base='http://127.0.0.1:8000/api';
function callApi($method,$url,$headers=[],$body=null){$ch=curl_init($url);curl_setopt($ch,CURLOPT_RETURNTRANSFER,true);curl_setopt($ch,CURLOPT_CUSTOMREQUEST,$method);$hs=['Accept: application/json'];foreach($headers as $k=>$v)$hs[]=$k.': '.$v;if($body!==null){$hs[]='Content-Type: application/json';curl_setopt($ch,CURLOPT_POSTFIELDS,json_encode($body));}curl_setopt($ch,CURLOPT_HTTPHEADER,$hs);$text=curl_exec($ch);$code=curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);return [$code,$text];}
[$c,$text]=callApi('POST',$base.'/auth/login',[],['email'=>$env['SUPERADMIN_EMAIL'],'password'=>$env['SUPERADMIN_PASSWORD']]);
$j=json_decode($text,true);echo json_encode(['login'=>$c,'role'=>$j['user']['role']??($j['role']??null),'hasToken'=>isset($j['token'])])."\n";
if(!empty($j['token'])){foreach(['/admin/stats','/admin/etablissements'] as $p){[$s,$t]=callApi('GET',$base.$p,['Authorization'=>'Bearer '.$j['token']]);echo json_encode(['path'=>$p,'status'=>$s,'sample'=>substr($t,0,250)])."\n";}}

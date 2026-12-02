<?php
$env=[];
foreach(file(__DIR__.'/SalamaBack/.env', FILE_IGNORE_NEW_LINES|FILE_SKIP_EMPTY_LINES) as $line){
  $line=trim($line); if($line===''||str_starts_with($line,'#')||!str_contains($line,'=')) continue;
  [$k,$v]=explode('=', $line, 2); $env[$k]=trim($v, "\"'");
}
$base='http://127.0.0.1:8000/api';
function api($method,$url,$headers=[],$body=null){
  $ch=curl_init($url); curl_setopt($ch,CURLOPT_RETURNTRANSFER,true); curl_setopt($ch,CURLOPT_CUSTOMREQUEST,$method);
  $hs=['Accept: application/json']; foreach($headers as $k=>$v)$hs[]=$k.': '.$v;
  if($body!==null){$hs[]='Content-Type: application/json';curl_setopt($ch,CURLOPT_POSTFIELDS,json_encode($body));}
  curl_setopt($ch,CURLOPT_HTTPHEADER,$hs);$text=curl_exec($ch);$code=curl_getinfo($ch,CURLINFO_HTTP_CODE);curl_close($ch);return [$code,json_decode($text,true),$text];
}
[$c,$j,$t]=api('POST',$base.'/auth/login',[],['email'=>$env['SUPERADMIN_EMAIL'],'password'=>$env['SUPERADMIN_PASSWORD']]);
$token=$j['token']??($j['data']['token']??null);
echo json_encode(['login'=>$c,'keys'=>array_keys(is_array($j)?$j:[]),'role'=>$j['user']['role']??($j['data']['user']['role']??null),'hasToken'=>boolval($token)])."\n";
if($token){foreach(['/admin/stats','/admin/etablissements'] as $p){[$s,$jj,$tt]=api('GET',$base.$p,['Authorization'=>'Bearer '.$token]);echo json_encode(['path'=>$p,'status'=>$s,'sample'=>substr($tt,0,300)])."\n";}}

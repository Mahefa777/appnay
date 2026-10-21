<?php
require __DIR__.'/vendor/autoload.php';
$app = require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$tables = ['patients','personnel','etablissements','consultations','medicines','invoices','invoice_items','payments','registre_pf','analyses_registre','analyses_registre_examens','traitements_patients','traitements','waiting_queues','rdvs','materiels','pharmacies','users','care_sessions','billing_items','financial_audit_logs','subscription_plans','subscriptions','etablissement_invitation_codes','parametres_centre','utilisateurs'];
foreach ($tables as $t) {
  try { $c = Illuminate\Support\Facades\DB::table($t)->count(); echo "$t=$c\n"; }
  catch (Throwable $e) { echo "$t=ERR: ".substr($e->getMessage(),0,200)."\n"; }
}

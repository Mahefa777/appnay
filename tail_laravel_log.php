<?php
$f = 'c:\\laragon\\www\\salama\\SalamaBack\\storage\\logs\\laravel.log';
$s = @filesize($f);
$len = 20000;
if ($s && $s > $len) {
    $fp = fopen($f, 'r');
    fseek($fp, $s - $len);
    echo stream_get_contents($fp);
    fclose($fp);
} else {
    echo file_get_contents($f);
}

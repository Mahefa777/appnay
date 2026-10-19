<?php
/**
 * Correctif MaterielController
 * - Supprime les BOM au début du fichier
 * - Corriges hasColumn('materiels' -> 'hasColumn('materiel')
 */
$f = __DIR__.'/app/Http/Controllers/Api/MaterielController.php';
if (!file_exists($f)) { echo "FILE_NOT_FOUND"; exit; }
$b = file_get_contents($f);
// Supprimer tous les BOM au debut
while (strlen($b) > 0 && $b[0] === "\xEF" && $b[1] === "\xBB" && $b[2] === "\xBF") {
    $b = substr($b, 3);
}
// Toujours partir de <?php
$pos = strpos($b, '<?php');
if ($pos !== 0) {
    $b = substr($b, $pos);
}
// Corrige les appels hasColumn
$b = str_replace("hasColumn('materiels'", "hasColumn('materiel'", $b);
// Nettoyer les lignes vides avant le namespace
$b = preg_replace('/^<\?php\s+\n/', "<?php\n", $b, 1);
file_put_contents($f, $b);
echo "FIXED len=" . strlen($b) . "\n";
echo "materiel_count=" . substr_count($b, "hasColumn('materiel'") . "\n";
echo "materiels_count=" . substr_count($b, "hasColumn('materiels'") . "\n";
echo "starts_with_php=" . (substr($b, 0, 5) === '<?php' ? 'YES' : 'NO') . "\n";

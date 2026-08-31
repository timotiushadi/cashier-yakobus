<?php
$mdFile = 'docs/BUG_REPORT.md';
// read lines, find where we appended and remove it
$lines = file($mdFile);
$keep = [];
$started = false;
foreach ($lines as $line) {
    if (str_contains($line, 'Tambahan dari Deep Scan (2026-08-28)')) {
        $started = true;
    }
    if (!$started) {
        $keep[] = $line;
    }
}
file_put_contents($mdFile, implode("", $keep));

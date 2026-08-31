<?php
$inputFile = 'C:\Users\OWNER\Downloads\iusinkub_cashier_yakobus(5).sql';
$outputFile = 'inserts_only.sql';

$input = fopen($inputFile, 'r');
$output = fopen($outputFile, 'w');

fwrite($output, "SET FOREIGN_KEY_CHECKS = 0;\n");

$isInsert = false;
while (($line = fgets($input)) !== false) {
    if (str_starts_with($line, 'INSERT INTO')) {
        $isInsert = true;
    }
    
    if ($isInsert) {
        fwrite($output, $line);
        // Multiline insert ends with a semicolon
        if (str_ends_with(trim($line), ';')) {
            $isInsert = false;
        }
    }
}

fwrite($output, "SET FOREIGN_KEY_CHECKS = 1;\n");
fclose($input);
fclose($output);
echo "Done extracting inserts.\n";

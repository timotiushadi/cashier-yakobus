<?php
$inputFile = 'inserts_only.sql';
$outputFile = 'inserts_fixed.sql';

$input = fopen($inputFile, 'r');
$output = fopen($outputFile, 'w');

// Disable FK checks and start transaction
fwrite($output, "SET FOREIGN_KEY_CHECKS = 0;\n");
// We don't want to import users, permission, role, permission_role, role_user 
// since we just seeded them. Let's filter those out.
$skipTables = ['users', 'permission', 'role', 'permission_role', 'role_user', 'product_category', 'selling_session'];

$skipCurrent = false;

while (($line = fgets($input)) !== false) {
    if (str_starts_with($line, 'INSERT INTO')) {
        $skipCurrent = false;
        foreach ($skipTables as $table) {
            if (str_contains($line, "`$table`")) {
                $skipCurrent = true;
                break;
            }
        }
    }
    
    if (!$skipCurrent) {
        fwrite($output, $line);
    }
}

fwrite($output, "SET FOREIGN_KEY_CHECKS = 1;\n");
fclose($input);
fclose($output);
echo "Filtered inserts created.\n";

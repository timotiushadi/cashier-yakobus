<?php
$inputFile = 'inserts_only.sql';
$outputFile = 'inserts_fixed.sql';

$input = fopen($inputFile, 'r');
$output = fopen($outputFile, 'w');

while (($line = fgets($input)) !== false) {
    if (str_starts_with($line, 'INSERT INTO `users`')) {
        // Hapus `is_operator`,
        $line = str_replace('`is_operator`, ', '', $line);
    } elseif (str_starts_with($line, '(') && str_contains($line, 'superadmin@mail.com') || str_contains($line, 'kasie@mail.com')) {
        // Karena kita tahu data users cuma ada beberapa baris, kita bisa modifikasi manual pakai regex atau sederhana
    }
    
    // Cara yang lebih aman untuk menghapus kolom ke-6 dari semua tuple VALUES:
    // Regex: find tuples (id, 'name', 'email', null, 'hash', 0, null, null, null, null)
    // and remove the 6th value (the `0, `).
    
    // Tapi karena tabel users di file sql ini, mari kita cari tahu baris mana yang menginsert user.
    // Menghapus nilai is_operator dari tuple:
    if (preg_match('/^\(\d+,\s*\'[^\']*\',\s*\'[^\']*\',\s*(?:NULL|\'[^\']*\'),\s*\'[^\']*\',\s*(\d+),\s*/', $line, $matches)) {
        // Kolom password bisa mengandung koma? Sepertinya tidak untuk bcrypt.
        // Mari kita hapus nilai integer (0 atau 1) setelah password.
        $line = preg_replace('/(^\(\d+,\s*\'[^\']*\',\s*\'[^\']*\',\s*(?:NULL|\'[^\']*\'),\s*\'[^\']*\',)\s*\d+,\s*/', '$1 ', $line);
    }

    fwrite($output, $line);
}
fclose($input);
fclose($output);
echo "Done.\n";

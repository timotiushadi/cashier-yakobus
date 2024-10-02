<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $permissions = [
            'dashboard' => [
                'access',
            ],
            'permission' => [
                'access',
            ],
            'role' => [
                'access',
                'create',
                'show',
                'edit',
                'delete',
            ],
            'user' => [
                'access',
                'create',
                'show',
                'edit',
                'delete',
            ],
            'type_user' => [
                'access',
            ],
            'supplier' => [
                'access',
                'create',
                'show',
                'edit',
                'delete',
                'print_excel'
            ],
            'product' => [
                'access',
                'create',
                'update',
                'delete',
                'print_barcode',
                'print_excel'
            ],
            'supply' => [
                'access',
                'create',
                'update',
                'delete',
                'print_invoice'
            ],
            'sell' => [
                'access',
                'create',
                'delete',
                'print_invoice',
            ]
        ];

        foreach ($permissions as $title => $permissionList) {
            foreach ($permissionList as $subTitle) {
                Permission::insert([
                    'title' => $title . '_' . $subTitle,
                ]);
            }
        }
    }
}

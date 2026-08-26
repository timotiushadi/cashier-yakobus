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
                'access' => 'Access the dashboard',
            ],
            'permission' => [
                'access' => 'Access permission management',
            ],
            'role' => [
                'access' => 'Access role management',
                'create' => 'Create new roles',
                'show' => 'View roles',
                'edit' => 'Edit roles',
                'delete' => 'Delete roles',
            ],
            'user' => [
                'access' => 'Access user management',
                'create' => 'Create new users',
                'show' => 'View users',
                'edit' => 'Edit users',
                'delete' => 'Delete users',
            ],
            'supplier' => [
                'access' => 'Access supplier management',
                'create' => 'Create new suppliers',
                'show' => 'View suppliers',
                'edit' => 'Edit suppliers',
                'delete' => 'Delete suppliers',
                'print_excel' => 'Export suppliers to Excel',
            ],
            'product' => [
                'access' => 'Access product management',
                'create' => 'Create new products',
                'update' => 'Update products',
                'delete' => 'Delete products',
                'print_barcode' => 'Print product barcodes',
                'print_excel' => 'Export products to Excel',
                'reset' => 'Reset all product quantities to zero',
                'sell_all' => 'Bulk toggle all products for sale',
                'activate_period' => 'Activate the next pricing period for all products',
            ],
            'supply' => [
                'access' => 'Access supply management',
                'create' => 'Create new supplies',
                'update' => 'Update supplies',
                'delete' => 'Delete supplies',
                'print_invoice' => 'Print supply invoices',
            ],
            'sell' => [
                'access' => 'Access selling management',
                'create' => 'Create new sales',
                'delete' => 'Delete sales',
                'print_invoice' => 'Print sales invoices',
            ],
            'session' => [
                'access' => 'Access selling session management',
                'create' => 'Create new selling sessions',
                'edit' => 'Edit selling sessions',
                'delete' => 'Delete selling sessions',
            ],
            'out_supply' => [
                'access' => 'Access product return (stock out) management',
                'create' => 'Record product returns to supplier',
            ],
        ];

        foreach ($permissions as $title => $permissionList) {
            foreach ($permissionList as $subTitle => $description) {
                Permission::insert([
                    'title' => $title . '_' . $subTitle,
                    'description' => $description,
                ]);
            }
        }
    }
}

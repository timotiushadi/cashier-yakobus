<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\Permission;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class PermissionRoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get all Permission & Set all Permission to Super Admin
        $getPermission = Permission::all();
        Role::findOrFail(1)->permission()->sync($getPermission->pluck('id'));

        $rolesAndPermissions = [
            2 => [
                'user' => ['access', 'show', 'edit', 'salary'],
                'supplier' => ['access','create','show','edit','delete','print_excel'],
                'product' => ['access','create','update','delete','print_barcode','print_excel'],
                'supply' => ['access','create','update','delete','print_invoice'],
                'sell' => ['access','create','delete','print_invoice',]
            ],
            3 => [
                'sell' => ['access', 'create', 'delete', 'print_invoice',]
            ],
            4 => [
                'product' => ['access', 'create', 'update', 'delete', 'print_barcode', 'print_excel'],
            ]
        ];

        foreach ($rolesAndPermissions as $roleId => $permissionsForRole) {
            $role = Role::findOrFail($roleId);
            foreach ($permissionsForRole as $resource => $actions) {
                foreach ($actions as $action) {
                    $title = $resource . '_' . $action;
                    $permission = Permission::where('title', $title)->first();

                    if ($permission) {
                        // Attach the permission to the role, but only if it's not already attached
                        if (!$role->permission->contains($permission->id)) {
                            $role->permission()->attach($permission->id);
                        }
                    }
                }
            }
        }
    }
}

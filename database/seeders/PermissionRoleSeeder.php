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
            // Kasie Cafe
            2 => [
                // every role lands on /dashboard right after login
                'dashboard' => ['access'],
                'user' => ['access', 'show', 'edit'],
                'supplier' => ['access','create','show','edit','delete','print_excel'],
                'product' => ['access','create','update','delete','print_barcode','print_excel'],
                'supply' => ['access','create','update','delete','print_invoice'],
                'sell' => ['access','create','delete','print_invoice',],
                'session' => ['access', 'create', 'edit', 'delete'],
                'out_supply' => ['access', 'create'],
            ],
            // Operator - cashier only, on purpose
            3 => [
                'dashboard' => ['access'],
                'sell' => ['access', 'create', 'delete', 'print_invoice',]
            ],
            // Supplier (4) - self-service concept was cancelled; role is
            // kept dormant with no permissions. Staff (Kasie Cafe) already
            // covers product_* and supply_* on suppliers' behalf.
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

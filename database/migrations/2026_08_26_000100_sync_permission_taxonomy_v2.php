<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Reconciles an already-seeded database with the updated permission
 * taxonomy in PermissionSeeder/PermissionRoleSeeder (bug #2 fix):
 * - adds the new session_*, out_supply_*, product_reset/sell_all/
 *   activate_period permissions and grants them where the seeder does
 * - drops the orphaned type_user_access permission (no feature ever used it)
 * - clears the Supplier role's permissions (self-service concept cancelled)
 */
return new class extends Migration
{
    public function up(): void
    {
        $newPermissions = [
            'product_reset' => 'Reset all product quantities to zero',
            'product_sell_all' => 'Bulk toggle all products for sale',
            'product_activate_period' => 'Activate the next pricing period for all products',
            'session_access' => 'Access selling session management',
            'session_create' => 'Create new selling sessions',
            'session_edit' => 'Edit selling sessions',
            'session_delete' => 'Delete selling sessions',
            'out_supply_access' => 'Access product return (stock out) management',
            'out_supply_create' => 'Record product returns to supplier',
        ];

        foreach ($newPermissions as $title => $description) {
            DB::table('permission')->updateOrInsert(
                ['title' => $title],
                ['description' => $description, 'updated_at' => now(), 'created_at' => now()]
            );
        }

        // Orphaned permission: no controller/page ever checked it.
        DB::table('permission')->where('title', 'type_user_access')->delete();
        // permission_role rows for it cascade-delete via the FK.

        // Super Admin holds every permission, including new ones.
        $superAdminRoleId = DB::table('role')->where('title', 'Super Admin')->value('id');

        if ($superAdminRoleId) {
            foreach (array_keys($newPermissions) as $title) {
                $permissionId = DB::table('permission')->where('title', $title)->value('id');

                if ($permissionId && !DB::table('permission_role')
                    ->where('role_id', $superAdminRoleId)
                    ->where('permission_id', $permissionId)
                    ->exists()) {
                    DB::table('permission_role')->insert([
                        'role_id' => $superAdminRoleId,
                        'permission_id' => $permissionId,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }

        $kasieCafeRoleId = DB::table('role')->where('title', 'Kasie Cafe')->value('id');

        if ($kasieCafeRoleId) {
            $kasieCafePermissions = [
                'session_access', 'session_create', 'session_edit', 'session_delete',
                'out_supply_access', 'out_supply_create',
            ];

            foreach ($kasieCafePermissions as $title) {
                $permissionId = DB::table('permission')->where('title', $title)->value('id');

                if ($permissionId && !DB::table('permission_role')
                    ->where('role_id', $kasieCafeRoleId)
                    ->where('permission_id', $permissionId)
                    ->exists()) {
                    DB::table('permission_role')->insert([
                        'role_id' => $kasieCafeRoleId,
                        'permission_id' => $permissionId,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }

        $supplierRoleId = DB::table('role')->where('title', 'Supplier')->value('id');

        if ($supplierRoleId) {
            DB::table('permission_role')->where('role_id', $supplierRoleId)->delete();
        }
    }

    public function down(): void
    {
        // Intentionally left blank: this is a one-way data reconciliation,
        // not a reversible schema change.
    }
};

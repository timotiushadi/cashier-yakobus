<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * The /dashboard route is now gated by can:dashboard_access, but every role
 * is redirected there right after login (AuthenticatedSessionController).
 * Grant it to the staff roles so login keeps working as it does today.
 */
return new class extends Migration
{
    public function up(): void
    {
        $permissionId = DB::table('permission')->where('title', 'dashboard_access')->value('id');

        if (!$permissionId) {
            return;
        }

        $roleIds = DB::table('role')->whereIn('title', ['Kasie Cafe', 'Operator'])->pluck('id');

        foreach ($roleIds as $roleId) {
            if (!DB::table('permission_role')
                ->where('role_id', $roleId)
                ->where('permission_id', $permissionId)
                ->exists()) {
                DB::table('permission_role')->insert([
                    'role_id' => $roleId,
                    'permission_id' => $permissionId,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        // Intentionally left blank: one-way data reconciliation.
    }
};

<?php

namespace App\Http\Controllers;

use App\Models\Role;
use Inertia\Inertia;
use App\Models\Permission;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('Backsite/ManagementAccess/Role/Index');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Role $role)
    {
        $permission = Permission::all();
        $role_permission = Role::with('permission')->findOrFail($role->id)->permission();
        // dd($role_permission);
        return Inertia::render('Backsite/ManagementAccess/Role/Edit', [
            'roles' => $role,
            'permissions' => $permission,
            'role_permissions' => $role_permission
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    // API
    public function apiGetList()
    {
        // Load roles with permissions and permission count
        return Role::withCount('permission')->get();
    }
}

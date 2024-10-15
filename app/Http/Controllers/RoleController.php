<?php

namespace App\Http\Controllers;

use App\Http\Requests\RoleUpdateRequest;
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
        $role->load('permission');
        return Inertia::render('Backsite/ManagementAccess/Role/Edit', [
            'roles' => $role,
            'permissions' => $permission,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(RoleUpdateRequest $request, Role $role)
    {
        $validated = $request->validated();
        // dd($request->all());

        // if request have title update
        if (isset($validated['title'])) {
            $role->update([
                'title' => $validated['title'],
            ]);
        }

        // if request have permission update
        if (isset($validated['permissionToSync'])) {
            $role->permission()->syncWithoutDetaching($validated['permissionToSync']);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

    // Custom
    public function detach_permission(Request $request, Role $role)
    {
        // Detach permission from role
        $role->permission()->detach($request->permission);
    }

    // API
    public function apiGetList()
    {
        // Load roles with permissions and permission count
        return Role::withCount('permission')->get();
    }
}

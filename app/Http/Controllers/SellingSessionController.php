<?php

namespace App\Http\Controllers;

use App\Models\SellingSession;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SellingSessionController extends Controller
{
    public function index()
    {
        return Inertia::render('Backsite/MasterData/Session/Index');
    }

    public function create()
    {
        return Inertia::render('Backsite/MasterData/Session/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|unique:selling_session,name'
        ]);

        SellingSession::create([
            'name' => $validated['name'],
        ]);
    }

    public function edit(SellingSession $id)
    {
        return Inertia::render('Backsite/MasterData/Session/Edit', [
            'selling_session' => $id
        ]);
    }

    public function update(Request $request, SellingSession $id)
    {
        // dd($request);
        $validated = $request->validate([
            'name' => 'required'
        ]);

        $id->update([
            'name' => $validated['name'],
        ]);
    }

    public function delete(SellingSession $id)
    {
        $id->forceDelete();
    }

    // API
    public function apiGetSession()
    {
        return SellingSession::all();
    }
}

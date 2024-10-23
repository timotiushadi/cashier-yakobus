<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Laravel\Socialite\Facades\Socialite;

class GoogleController extends Controller
{
    public function login()
    {
        try {
            return Socialite::driver('google')->redirect();
        } catch (\Throwable $e) {
            Log::error($e->getMessage());
        }
    }

    public function callback()
    {
        try {
            $user = Socialite::driver('google')->user();
            // dd($user);

            // Check if email already in database
            $is_user = User::where('email', $user->getEmail())->first();
            if (!$is_user) {
                // if email not already in database
                try {
                    $saveGoogleID = User::create([
                        'name' => $user->getName(),
                        'email' => $user->getEmail(),
                        'password' => Hash::make($user->getName() . '@' . $user->getId()),
                        'position_id' => 1,
                        'google_id' => $user->getId(),
                    ]);
                    User::findOrFail($saveGoogleID->id)->role()->sync(3);
                } catch (\Throwable $e) {
                    Log::error($e->getMessage());
                }
            } else {
                try {
                    User::where('email', $user->getEmail())->update([
                        'google_id' => $user->getId(),
                    ]);
                    $saveGoogleID = User::where('email', $user->getEmail())->first();
                } catch (\Throwable $e) {
                    Log::error($e->getMessage());
                }
            }

            Auth::loginUsingId($saveGoogleID->id);
            return redirect()->route('dashboard');
        } catch (\Throwable $e) {
            Log::error($e->getMessage());
        }
    }
}

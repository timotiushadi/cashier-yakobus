<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::insert(
            [
                [
                    'name'           => 'Super Admin',
                    'email'          => 'superadmin@mail.com',
                    'password'       => Hash::make('password'),
                    'remember_token' => null,
                ],
                [
                    'name'           => 'Kasie Cafe',
                    'email'          => 'kasie@mail.com',
                    'password'       => Hash::make('password'),
                    'remember_token' => null,
                ],
                [
                    'name'           => 'Operator',
                    'email'          => 'operator@mail.com',
                    'password'       => Hash::make('password'),
                    'remember_token' => null,
                ],
                [
                    'name'           => 'Supplier',
                    'email'          => 'supplier@mail.com',
                    'password'       => Hash::make('password'),
                    'remember_token' => null,
                ]
            ]
        );
    }
}

<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class RoleUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::findOrFail(1)->role()->sync(1);
        User::findOrFail(2)->role()->sync(2);
        User::findOrFail(3)->role()->sync(3);
        User::findOrFail(4)->role()->sync(4);
    }
}

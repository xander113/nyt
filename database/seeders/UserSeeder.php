<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@casenn.com'],
            [
                'name'     => 'CaseNN Admin',
                'password' => Hash::make('password'),
                'role'     => 'administrator',
                'bio'      => 'Site administrator for Case News Network.',
            ]
        );

        User::firstOrCreate(
            ['email' => 'journalist@casenn.com'],
            [
                'name'     => 'Jane Doe',
                'password' => Hash::make('password'),
                'role'     => 'journalist',
                'bio'      => 'Senior correspondent covering world affairs.',
            ]
        );

        User::firstOrCreate(
            ['email' => 'reader@casenn.com'],
            [
                'name'     => 'John Reader',
                'password' => Hash::make('password'),
                'role'     => 'reader',
            ]
        );
    }
}

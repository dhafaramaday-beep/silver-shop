<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@silvershop.id'],
            [
                'name' => 'Aria Pradana',
                'password' => 'admin12345',
                'role' => 'admin',
                'phone' => '0812-9000-1100',
                'address' => 'Silver Shop HQ, Jl. Senopati No. 21',
                'city' => 'Jakarta Selatan',
                'province' => 'DKI Jakarta',
                'postal_code' => '12190',
            ]
        );

        User::updateOrCreate(
            ['email' => 'user@silvershop.id'],
            [
                'name' => 'Nadia Prameswari',
                'password' => 'user12345',
                'role' => 'user',
                'phone' => '0813-2233-4455',
                'address' => 'Jl. Cipete Raya No. 18, Cilandak',
                'city' => 'Jakarta Selatan',
                'province' => 'DKI Jakarta',
                'postal_code' => '12410',
            ]
        );

        User::updateOrCreate(
            ['email' => 'bagas@example.com'],
            [
                'name' => 'Bagas Pratama',
                'password' => 'bagas12345',
                'role' => 'user',
                'phone' => '0821-7788-9900',
                'address' => 'Jl. Sukajadi No. 77',
                'city' => 'Bandung',
                'province' => 'Jawa Barat',
                'postal_code' => '40162',
            ]
        );
    }
}

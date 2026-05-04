<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'World',        'slug' => 'world',        'color' => '#1d4ed8', 'description' => 'Global news and international affairs.'],
            ['name' => 'Politics',     'slug' => 'politics',     'color' => '#dc2626', 'description' => 'Political news and analysis.'],
            ['name' => 'Business',     'slug' => 'business',     'color' => '#16a34a', 'description' => 'Markets, economy, and corporate news.'],
            ['name' => 'Technology',   'slug' => 'technology',   'color' => '#7c3aed', 'description' => 'Tech industry, science, and innovation.'],
            ['name' => 'Science',      'slug' => 'science',      'color' => '#0891b2', 'description' => 'Scientific discoveries and research.'],
            ['name' => 'Health',       'slug' => 'health',       'color' => '#059669', 'description' => 'Health, medicine, and wellness.'],
            ['name' => 'Culture',      'slug' => 'culture',      'color' => '#d97706', 'description' => 'Arts, culture, and entertainment.'],
            ['name' => 'Opinion',      'slug' => 'opinion',      'color' => '#475569', 'description' => 'Editorials and opinion pieces.'],
        ];

        foreach ($categories as $cat) {
            Category::firstOrCreate(['slug' => $cat['slug']], $cat);
        }
    }
}

<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\Category;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ArticleSeeder extends Seeder
{
    public function run(): void
    {
        $journalist = User::where('role', 'journalist')->first();
        $admin      = User::where('role', 'administrator')->first();

        if (! $journalist || ! $admin) {
            return;
        }

        $tags = ['Breaking', 'Analysis', 'Exclusive', 'Report', 'Investigation', 'Feature'];
        foreach ($tags as $tagName) {
            Tag::firstOrCreate(['name' => $tagName], ['slug' => Str::slug($tagName)]);
        }

        $samples = [
            [
                'category' => 'world',
                'author'   => $journalist,
                'title'    => 'Global Leaders Convene for Historic Climate Summit',
                'excerpt'  => 'Representatives from over 190 nations gathered in Geneva to address mounting concerns over accelerating climate change.',
                'content'  => '<p>World leaders gathered in Geneva for what analysts are calling the most consequential climate summit in a decade. Negotiators worked through the night to reach a preliminary framework on carbon reduction targets, with several major economies breaking ranks to propose more ambitious timelines than previously expected.</p><p>The summit, now in its third day, has seen unprecedented participation from both developed and developing nations. Key sticking points remain around financial commitments to the global south and the pace of transition away from fossil fuels.</p><p>Environmental groups have maintained a cautious optimism, noting that this represents the first time all G20 nations have agreed to submit to an independent verification process for their emissions data.</p>',
                'breaking' => true,
                'status'   => 'published',
                'tags'     => ['Breaking', 'Analysis'],
            ],
            [
                'category' => 'technology',
                'author'   => $journalist,
                'title'    => 'AI Research Teams Achieve New Benchmark in Language Comprehension',
                'excerpt'  => 'A consortium of research institutions has published findings suggesting a breakthrough in machine comprehension of nuanced language.',
                'content'  => '<p>In a paper released this week, researchers from three leading institutions have demonstrated a new model architecture that substantially outperforms existing systems on standardized language comprehension tests. The work focuses particularly on understanding implied meaning and cultural context — long-standing weaknesses in current AI systems.</p><p>The development carries significant implications for natural language processing applications, from translation tools to automated legal document analysis. Critics, however, urge caution, noting that benchmark performance does not always translate to reliable real-world deployment.</p>',
                'breaking' => false,
                'status'   => 'published',
                'tags'     => ['Report'],
            ],
            [
                'category' => 'politics',
                'author'   => $admin,
                'title'    => 'Senate Committee Advances Infrastructure Spending Bill',
                'excerpt'  => 'The bill, which allocates funds across transportation, broadband, and water systems, passed committee review with bipartisan support.',
                'content'  => '<p>After months of negotiations, the Senate Infrastructure Committee voted to advance a comprehensive spending package that covers over 2,000 individual projects across 48 states. The vote was notably bipartisan, a rare occurrence in the current legislative session.</p><p>The bill still faces a full Senate vote and potential reconciliation with a competing House version before it can be sent to the President. Proponents argue the investment will create hundreds of thousands of jobs, while fiscal hawks have raised concerns about long-term debt implications.</p>',
                'breaking' => false,
                'status'   => 'published',
                'tags'     => ['Analysis', 'Report'],
            ],
            [
                'category' => 'business',
                'author'   => $journalist,
                'title'    => 'Central Bank Signals Pause in Rate Hike Cycle',
                'excerpt'  => 'Policymakers cited easing inflation data and mixed employment signals as reasons for a more cautious approach going forward.',
                'content'  => '<p>In its quarterly policy statement, the central bank indicated it would hold rates steady at its next scheduled meeting, citing improving but still elevated inflation figures. The signal marks a potential pivot after fourteen consecutive months of rate increases.</p><p>Markets reacted positively to the announcement, with equity indices rising and bond yields declining. Economists are divided on whether the pause represents a true cycle end or a temporary hold before further tightening.</p>',
                'breaking' => false,
                'status'   => 'published',
                'tags'     => ['Analysis'],
            ],
            [
                'category' => 'health',
                'author'   => $journalist,
                'title'    => 'New Findings Link Gut Microbiome to Cognitive Function',
                'excerpt'  => 'A longitudinal study involving more than 40,000 participants suggests a measurable connection between gut bacteria diversity and memory performance.',
                'content'  => '<p>Researchers at a leading medical research centre have published results from a twelve-year longitudinal study indicating that individuals with higher gut microbiome diversity consistently outperformed peers on standardized cognitive assessments. The study controlled for diet, exercise, and socioeconomic factors.</p><p>While the research does not establish direct causation, the correlation is strong enough that several pharmaceutical firms have begun exploring probiotic-based interventions aimed at cognitive health maintenance. Experts caution that widespread clinical applications remain years away.</p>',
                'breaking' => false,
                'status'   => 'published',
                'tags'     => ['Feature', 'Report'],
            ],
        ];

        foreach ($samples as $data) {
            $category = Category::where('slug', $data['category'])->first();
            if (! $category) {
                continue;
            }

            $article = Article::firstOrCreate(
                ['slug' => Str::slug($data['title'])],
                [
                    'user_id'     => $data['author']->id,
                    'category_id' => $category->id,
                    'title'       => $data['title'],
                    'excerpt'     => $data['excerpt'],
                    'content'     => $data['content'],
                    'status'      => $data['status'],
                    'is_breaking' => $data['breaking'],
                    'published_at'=> now()->subHours(rand(1, 72)),
                    'views_count' => rand(50, 5000),
                ]
            );

            if (! empty($data['tags'])) {
                $tagIds = Tag::whereIn('name', $data['tags'])->pluck('id');
                $article->tags()->syncWithoutDetaching($tagIds);
            }
        }
    }
}

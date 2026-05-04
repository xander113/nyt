<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class DetectSuspiciousRequests
{
    /**
     * User-agents that are definitively blocked.
     */
    protected array $blockedAgents = [
        'sqlmap', 'nikto', 'nmap', 'masscan', 'zgrab',
        'dirbuster', 'dirb', 'gobuster', 'wfuzz', 'nuclei',
    ];

    /**
     * Path patterns that indicate scanning/probing.
     */
    protected array $suspiciousPaths = [
        '/.env', '/wp-admin', '/wp-login', '/phpinfo',
        '/adminer', '/.git', '/config', '/backup',
        '//etc/passwd', '/etc/shadow',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $ip = $request->ip();

        // ── Hard block if IP is flagged as malicious ──────────────────────────
        if (Cache::get('blocked_ip:' . $ip)) {
            return response('', Response::HTTP_TOO_MANY_REQUESTS);
        }

        // ── Block known scanner user-agents ───────────────────────────────────
        $userAgent = strtolower($request->userAgent() ?? '');
        foreach ($this->blockedAgents as $blocked) {
            if (str_contains($userAgent, $blocked)) {
                Log::warning('Blocked scanner UA', ['ip' => $ip, 'ua' => $userAgent]);

                return response('', Response::HTTP_FORBIDDEN);
            }
        }

        // ── Block obvious path probes ──────────────────────────────────────────
        $path = strtolower($request->path());
        foreach ($this->suspiciousPaths as $suspicious) {
            if (str_contains($path, $suspicious)) {
                $this->recordStrike($ip);

                return response('', Response::HTTP_NOT_FOUND);
            }
        }

        // ── Detect high-frequency bursts per IP ────────────────────────────────
        $burstKey = 'burst:' . $ip;
        $count    = Cache::get($burstKey, 0);

        if ($count > 500) {
            // Auto-block for 10 minutes after sustained burst
            Cache::put('blocked_ip:' . $ip, true, now()->addMinutes(10));
            Log::warning('Auto-blocked IP for sustained burst', ['ip' => $ip]);

            return response('', Response::HTTP_TOO_MANY_REQUESTS);
        }

        Cache::put($burstKey, $count + 1, now()->addMinutes(1));

        return $next($request);
    }

    protected function recordStrike(string $ip): void
    {
        try {
            $strikes = Cache::get('strikes:' . $ip, 0) + 1;
            Cache::put('strikes:' . $ip, $strikes, now()->addHour());

            if ($strikes >= 5) {
                Cache::put('blocked_ip:' . $ip, true, now()->addHours(2));
                Log::warning('Auto-blocked IP after strikes', ['ip' => $ip, 'strikes' => $strikes]);
            }
        } catch (\Throwable $e) {
            Log::error('Strike recording failed', ['error' => $e->getMessage()]);
        }
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'bio',
        'avatar',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
        ];
    }

    // ─── Role helpers ─────────────────────────────────────────────────────────

    public function isAdministrator(): bool
    {
        return $this->role === 'administrator';
    }

    public function isJournalist(): bool
    {
        return $this->role === 'journalist';
    }

    public function isReader(): bool
    {
        return $this->role === 'reader';
    }

    public function hasRole(string $role): bool
    {
        return $this->role === $role;
    }

    public function canPublish(): bool
    {
        return in_array($this->role, ['journalist', 'administrator'], true);
    }

    // ─── Relationships ────────────────────────────────────────────────────────

    public function articles(): HasMany
    {
        return $this->hasMany(Article::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    // ─── Scopes ───────────────────────────────────────────────────────────────

    public function scopeJournalists($query)
    {
        return $query->where('role', 'journalist');
    }

    public function scopeAdministrators($query)
    {
        return $query->where('role', 'administrator');
    }
}

<?php

namespace App\Support;

use Illuminate\Support\Facades\File;

/**
 * Payment methods aren't backed by a DB table in this app - the single
 * source of truth is the static JSON the frontend dropdown also reads from
 * (resources/js/Data/Json/PaymentMethod.json). This resolves an ID by name
 * from that same file instead of hardcoding an ID that only happens to
 * match today's data (issue #68).
 */
class PaymentMethodConfig
{
    public static function idFor(string $name): ?int
    {
        $methods = json_decode(
            File::get(resource_path('js/Data/Json/PaymentMethod.json')),
            true
        )['methods'] ?? [];

        return collect($methods)->firstWhere('name', $name)['id'] ?? null;
    }

    public static function cashId(): ?int
    {
        return self::idFor('Tunai');
    }
}

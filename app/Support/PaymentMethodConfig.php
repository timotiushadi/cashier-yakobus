<?php

namespace App\Support;

use Illuminate\Support\Facades\File;

/**
 * Payment methods aren't backed by a DB table in this app - the single
 * source of truth is the static JSON the frontend dropdown also reads from
 * (resources/js/Data/Json/PaymentMethod.json). This resolves an ID by name
 * from that same file instead of hardcoding an ID that only happens to
 * match today's data (issue #68).
 *
 * There are, however, TWO lists: the JSON above and the enum on
 * `selling_payment.payment_method`, declared in the 2024_09_03 migration as
 * ['Cash/Tunai', 'Transfer via BCA', 'QRIS']. They do not agree - the JSON
 * calls cash 'Tunai', the enum calls it 'Cash/Tunai', and the JSON has
 * dropped 'Transfer via BCA' entirely while the enum still carries it.
 *
 * Until #98 the controller wrote the numeric JSON ID straight into that
 * enum column. MySQL accepts an integer there and reads it as a POSITIONAL
 * INDEX, so `1` landed as 'Cash/Tunai' and `3` as 'QRIS' - correct purely
 * because the ID happened to match the enum's ordering. Renumber QRIS to 2
 * in the JSON and every new QRIS sale silently records as 'Transfer via
 * BCA'. No error, no warning, and no way to tell afterwards.
 *
 * So the divergence gets written down here, once, in ENUM_NAMES, instead of
 * being implied by the ordering of two files that nothing keeps in step.
 * Callers resolve an ID to the enum's own string and store that; position
 * stops mattering.
 */
class PaymentMethodConfig
{
    /**
     * The exact strings `selling_payment.payment_method` accepts. Kept in
     * the migration's order so the mismatch with the JSON stays visible.
     */
    public const ENUM_VALUES = ['Cash/Tunai', 'Transfer via BCA', 'QRIS'];

    /**
     * JSON name => enum value. Only the names that actually differ need an
     * entry; anything absent is already identical in both lists.
     */
    private const ENUM_NAMES = [
        'Tunai' => 'Cash/Tunai',
    ];

    /**
     * @return array<int, array{id: int, name: string}>
     */
    public static function methods(): array
    {
        return json_decode(
            File::get(resource_path('js/Data/Json/PaymentMethod.json')),
            true
        )['methods'] ?? [];
    }

    public static function idFor(string $name): ?int
    {
        return collect(self::methods())->firstWhere('name', $name)['id'] ?? null;
    }

    public static function cashId(): ?int
    {
        return self::idFor('Tunai');
    }

    /**
     * Every ID the dropdown can currently produce. Used by the FormRequest
     * so validation follows the JSON instead of a hardcoded list that has
     * already drifted out of date.
     *
     * @return array<int, int>
     */
    public static function ids(): array
    {
        return collect(self::methods())->pluck('id')->all();
    }

    /**
     * The value to store in the enum column for a given dropdown ID.
     *
     * Returns null for an ID the JSON doesn't define, which the caller is
     * expected to reject. Previously an unknown value went to the database
     * and got coerced (MySQL) or rejected with a CHECK violation (sqlite) -
     * either way the decision was made too far from where it could be
     * explained.
     */
    public static function enumValueForId(int $id): ?string
    {
        $name = collect(self::methods())->firstWhere('id', $id)['name'] ?? null;

        if ($name === null) {
            return null;
        }

        $enumValue = self::ENUM_NAMES[$name] ?? $name;

        // A name present in the JSON but missing from the enum can't be
        // stored at all. Better to find out here than to have MySQL take
        // its own guess at what was meant.
        return in_array($enumValue, self::ENUM_VALUES, true) ? $enumValue : null;
    }
}

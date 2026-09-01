<?php

namespace App\Exceptions;

/**
 * Thrown for "client-fixable" checkout failures during selling transaction
 * processing - insufficient stock or a product that no longer exists.
 *
 * Kept distinct from a generic \Exception so ProductSellingTransactionController::store()
 * can catch it separately and respond 422 with the real reason, instead of
 * having it collapse into the outer catch-all's generic 500 response
 * (issue #34).
 */
class InsufficientStockException extends \Exception
{
}

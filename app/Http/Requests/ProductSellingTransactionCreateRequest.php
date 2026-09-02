<?php

namespace App\Http\Requests;

use App\Support\PaymentMethodConfig;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductSellingTransactionCreateRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->check() && \Illuminate\Support\Facades\Gate::allows('sell_create');
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // dd($this->all());
        return [
            'data.session_id' => 'required|exists:selling_session,id|numeric',
            'data.items' => ['required', 'array', 'min:1'],
            'data.items.*.id' => ['required', 'integer', 'exists:product,id'],
            'data.items.*.quantity' => ['required', 'integer', 'min:1'],
            'data.items.*.selling_price' => ['required', 'numeric', 'min:1'],
            'data.items.*.total_price' => ['required', 'numeric', 'min:1'],
            // The accepted IDs come from the same static JSON the dropdown
            // renders from, not a hardcoded list (issue #98). The old
            // literal [1, 2, 3] still allowed 2, an ID the JSON dropped
            // some time ago - it would have passed validation and then been
            // stored as 'Transfer via BCA'.
            'data.payment_method' => [
                'required',
                Rule::in(PaymentMethodConfig::ids()),
            ],
            'data.total_payment' => 'required|numeric|min:0',
            'data.amount_received' => ['required', 'numeric', 'min:1'],
            // Refund required if payment method is cash. No DB-backed
            // PaymentMethod table exists, so "cash" is resolved by name
            // from the same static JSON the frontend dropdown reads from,
            // instead of hardcoding the ID (issue #68).
            'data.refund' => [
                Rule::requiredIf(fn () => (int) $this->input('data.payment_method') === PaymentMethodConfig::cashId()),
                'numeric',
                'min:0', // Refund cannot be negative
            ],
        ];
    }

    // return message
    public function messages()
    {
        return [
            'data.items.required' => 'The items field is required.',
            'data.items.array' => 'The items must be a valid array.',
            'data.items.min' => 'At least one item is required.',

            'data.items.*.id.required' => 'The product ID is required for each item.',
            'data.items.*.id.integer' => 'The product ID must be an integer.',
            'data.items.*.id.exists' => 'The selected product ID does not exist.',

            'data.items.*.quantity.required' => 'The quantity is required for each item.',
            'data.items.*.quantity.integer' => 'The quantity must be an integer.',
            'data.items.*.quantity.min' => 'The quantity must be at least 1.',

            'data.items.*.selling_price.required' => 'The selling price is required for each item.',
            'data.items.*.selling_price.numeric' => 'The selling price must be a numeric value.',
            'data.items.*.selling_price.min' => 'The selling price must be at least 1.',

            'data.items.*.total_price.required' => 'The total price is required for each item.',
            'data.items.*.total_price.numeric' => 'The total price must be a numeric value.',
            'data.items.*.total_price.min' => 'The total price must be at least 1.',

            'data.amount_received.required' => 'The amount received is required.',
            'data.amount_received.numeric' => 'The amount received must be a numeric value.',
            'data.amount_received.min' => 'The amount received must be at least 1000.',

            'data.payment_method.required' => 'The payment method is required.',
            'data.payment_method.in' => 'The selected payment method is invalid.',

            'data.refund.required_if' => 'Refund is required for cash payments.',
            'data.refund.numeric' => 'The refund amount must be a numeric value.',
            'data.refund.min' => 'Refund cannot be negative.',

            'data.total_payment.required' => 'The total payment is required.',
            'data.total_payment.numeric' => 'The total payment must be a numeric value.',
            'data.total_payment.min' => 'The total payment must be at least 0.',

            'data.session_id.required' => 'The session ID is required.',
            'data.session_id.exists' => 'The selected session ID does not exist.',
            'data.session_id.numeric' => 'The session ID must be a numeric value.',
        ];
    }
}

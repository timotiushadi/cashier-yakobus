<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductSellingTransactionCreateRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->check() && auth()->user()->role()->whereIn('role_id', [1, 2, 3])->exists();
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
            'data.amount_received' => ['required', 'numeric', 'min:1'],
            'data.items' => ['required', 'array', 'min:1'],
            'data.items.*.id' => ['required', 'integer', 'exists:product,id'],
            'data.items.*.quantity' => ['required', 'integer', 'min:1'],
            'data.items.*.selling_price' => ['required', 'numeric', 'min:1'],
            'data.items.*.total_price' => ['required', 'numeric', 'min:1'],
            'data.payment_method' => [
                'required',
                Rule::in([
                    1,
                    2,
                    3
                ])
            ],
            'data.refund' => 'required|numeric|min:0',
            'data.total_payment' => 'required|numeric|min:0',
        ];
    }
}

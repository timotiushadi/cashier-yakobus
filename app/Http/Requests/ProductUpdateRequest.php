<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductUpdateRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->check() && auth()->user()->role()->whereIn('role_id', [1, 2])->exists();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'category_id' => [''],
            'name' => ['string', 'max:160'],
            'selling_price' => ['numeric'],
            'stock_quantity' => ['numeric'],
            'return_price' => ['numeric'],
            'barcode_quota' => ['numeric'],
            'initial_quantity' => ['numeric'],
            'is_carry_over' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'category_id.required' => 'The category field is required.',
            'name.string' => 'The product name must be a valid string.',
            'name.max' => 'The product name may not exceed 160 characters.',
            'selling_price.numeric' => 'The selling price must be a valid number.',
            'stock_quantity.numeric' => 'The stock quantity must be a valid number.',
            'return_price.numeric' => 'The return price must be a valid number.',
            'barcode_quota.numeric' => 'The barcode quota must be a valid number.',
            'initial_quantity.numeric' => 'The initial quantity must be a valid number.',
            'is_carry_over.boolean' => 'The carry-over flag must be true or false.',
        ];
    }
}

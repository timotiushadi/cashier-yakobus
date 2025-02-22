<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductCreateRequest extends FormRequest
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
            'supplier_id' => ['required'],
            'category_id' => ['required'],
            'name' => ['required', 'string', 'max:160'],
            'selling_price' => ['required'],
            'stock_quantity' => ['required', 'numeric'],
            'return_price' => ['required'],
            'barcode_quota' => ['required'],
        ];
    }

    public function messages(): array
    {
        return [
            'supplier_id.required' => 'The supplier field is required.',
            'category_id.required' => 'The category field is required.',
            'name.required' => 'The product name is required.',
            'name.string' => 'The product name must be a valid string.',
            'name.max' => 'The product name may not exceed 160 characters.',
            'selling_price.required' => 'The selling price is required.',
            'stock_quantity.required' => 'The stock quantity is required.',
            'stock_quantity.numeric' => 'The stock quantity must be a valid number.',
            'return_price.required' => 'The return price is required.',
            'barcode_quota.required' => 'The barcode quota is required.',
        ];
    }
}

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
            'supplier_no'   => ['required', 'exists:supplier,no'],
            'supplier_id'   => ['required', 'exists:supplier,id'],
            'category_id'   => ['required', 'exists:product_category,id'],
            'name'          => ['required', 'string', 'max:160'],
            'selling_price' => ['required', 'numeric', 'min:0'],
            'stock_quantity' => ['required', 'integer', 'min:0'],
            'return_price'  => ['required', 'numeric', 'min:0'],
            'barcode_quota' => ['required', 'integer', 'min:1'],
            'year'          => ['required', 'max:4'],
        ];
    }

    public function messages(): array
    {
        return [
            'supplier_id.required'    => 'Please select a supplier.',
            'supplier_id.exists'      => 'The selected supplier is invalid.',

            'supplier_no.required'    => 'Please select a supplier.',
            'supplier_no.exists'      => 'The selected supplier is invalid.',

            'category_id.required'    => 'Please select a product category.',
            'category_id.exists'      => 'The selected category is invalid.',

            'name.required'           => 'The product name is required.',
            'name.string'             => 'The product name must be a valid string.',
            'name.max'                => 'The product name may not exceed 160 characters.',

            'selling_price.required'  => 'The selling price is required.',
            'selling_price.numeric'   => 'The selling price must be a number.',
            'selling_price.min'       => 'The selling price must be at least 0.',

            'stock_quantity.required' => 'The stock quantity is required.',
            'stock_quantity.integer'  => 'The stock quantity must be an integer.',
            'stock_quantity.min'      => 'The stock quantity cannot be negative.',

            'return_price.required'   => 'The return price is required.',
            'return_price.numeric'    => 'The return price must be a number.',
            'return_price.min'        => 'The return price must be at least 0.',

            'barcode_quota.required'  => 'The barcode quota is required.',
            'barcode_quota.integer'   => 'The barcode quota must be an integer.',
            'barcode_quota.min'       => 'The barcode quota must be at least 1.',

            'year.required'           => 'The year is required.',
            'year.max'                => 'The year may not exceed 4 characters.',
        ];
    }
}

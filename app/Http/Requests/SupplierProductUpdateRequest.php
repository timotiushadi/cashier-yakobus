<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SupplierProductUpdateRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->check() && auth()->user()->role()->whereIn('role_id', [1])->exists();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules()
    {
        return [
            'products' => 'required|array|min:1',
            'products.*.id' => 'required|integer|exists:product,id',
            'products.*.name' => 'required|string|max:255',
            'products.*.category_id' => 'required|integer|exists:product_category,id',
            'products.*.selling_price' => 'required|numeric|min:0',
            'products.*.next_selling_price' => 'nullable|numeric|min:0',
            'products.*.barcode_quota' => 'required|integer|min:1',
            'products.*.stock_quantity' => 'required|integer|min:0',
            'products.*.initial_quantity' => 'required|integer|min:0',
            'products.*.return_price' => 'required|numeric|min:0',
            'products.*.is_selling' => 'required|boolean',
        ];
    }

    public function messages()
    {
        return [
            'products.required' => 'Products are required.',
            'products.array' => 'Products must be an array.',
            'products.min' => 'At least one product is required.',

            'products.*.id.required' => 'Product ID is required.',
            'products.*.id.integer' => 'Product ID must be an integer.',
            'products.*.id.exists' => 'The selected product ID does not exist.',

            'products.*.name.required' => 'Product name is required.',
            'products.*.name.string' => 'Product name must be a string.',
            'products.*.name.max' => 'Product name may not be greater than 255 characters.',

            'products.*.category_id.required' => 'Product category is required.',
            'products.*.category_id.integer' => 'Product category ID must be an integer.',
            'products.*.category_id.exists' => 'The selected product category does not exist.',

            'products.*.selling_price.required' => 'Selling price is required.',
            'products.*.selling_price.numeric' => 'Selling price must be a valid number.',
            'products.*.selling_price.min' => 'Selling price must be at least 0.',

            'products.*.next_selling_price.numeric' => 'Next period selling price must be a valid number.',
            'products.*.next_selling_price.min' => 'Next period selling price must be at least 0.',

            'products.*.barcode_quota.required' => 'Barcode quota is required.',
            'products.*.barcode_quota.integer' => 'Barcode quota must be an integer.',
            'products.*.barcode_quota.min' => 'Barcode quota must be at least 1.',

            'products.*.stock_quantity.required' => 'Stock quantity is required.',
            'products.*.stock_quantity.integer' => 'Stock quantity must be an integer.',
            'products.*.stock_quantity.min' => 'Stock quantity must be at least 0.',

            'products.*.initial_quantity.required' => 'Initial quantity is required.',
            'products.*.initial_quantity.integer' => 'Initial quantity must be an integer.',
            'products.*.initial_quantity.min' => 'Initial quantity must be at least 0.',

            'products.*.return_price.required' => 'Return price is required.',
            'products.*.return_price.numeric' => 'Return price must be a valid number.',
            'products.*.return_price.min' => 'Return price must be at least 0.',

            'products.*.is_selling.required' => 'The selling status is required.',
            'products.*.is_selling.boolean' => 'The selling status must be true or false.',
        ];
    }
}

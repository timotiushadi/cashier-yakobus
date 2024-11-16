<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class InSupplierProductTransactionCreateRequest extends FormRequest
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
            'data.items' => 'required|array|min:1',
            'data.items.*.barcode' => 'required|string|max:255',
            'data.items.*.id' => 'required|integer|exists:product,id',
            'data.items.*.name' => 'required|string|max:255',
            'data.items.*.selling_price' => 'required|numeric|min:0',
            'data.items.*.quantity' => 'required|integer|min:1',
            'data.items.*.total_price' => 'required|numeric|min:0',
            'data.items.*.supplier' => 'required|array',
            'data.items.*.supplier.id' => 'required|integer|exists:supplier,id',
            'data.items.*.supplier.name' => 'required|string|max:255',
        ];
    }

    public function messages()
    {
        return [
            'data.items.required' => 'The items array is required.',
            'data.items.array' => 'The items must be an array.',
            'data.items.min' => 'At least one item is required.',

            'data.items.*.barcode.required' => 'The barcode is required.',
            'data.items.*.barcode.string' => 'The barcode must be a string.',
            'data.items.*.barcode.max' => 'The barcode may not be greater than 255 characters.',

            'data.items.*.id.required' => 'The product ID is required.',
            'data.items.*.id.integer' => 'The product ID must be an integer.',
            'data.items.*.id.exists' => 'The selected product ID does not exist.',

            'data.items.*.name.required' => 'The product name is required.',
            'data.items.*.name.string' => 'The product name must be a string.',
            'data.items.*.name.max' => 'The product name may not be greater than 255 characters.',

            'data.items.*.selling_price.required' => 'The selling price is required.',
            'data.items.*.selling_price.numeric' => 'The selling price must be a numeric value.',
            'data.items.*.selling_price.min' => 'The selling price must be at least 0.',

            'data.items.*.quantity.required' => 'The quantity is required.',
            'data.items.*.quantity.integer' => 'The quantity must be an integer.',
            'data.items.*.quantity.min' => 'The quantity must be at least 1.',

            'data.items.*.total_price.required' => 'The total price is required.',
            'data.items.*.total_price.numeric' => 'The total price must be a numeric value.',
            'data.items.*.total_price.min' => 'The total price must be at least 0.',

            'data.items.*.supplier.required' => 'The supplier data is required.',
            'data.items.*.supplier.array' => 'The supplier data must be an array.',

            'data.items.*.supplier.id.required' => 'The supplier ID is required.',
            'data.items.*.supplier.id.integer' => 'The supplier ID must be an integer.',
            'data.items.*.supplier.id.exists' => 'The selected supplier ID does not exist.',

            'data.items.*.supplier.name.required' => 'The supplier name is required.',
            'data.items.*.supplier.name.string' => 'The supplier name must be a string.',
            'data.items.*.supplier.name.max' => 'The supplier name may not be greater than 255 characters.',
        ];
    }
}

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
            'description' => ['string', 'max:160'],
            'selling_price' => ['required'],
            'stock_quantity' => ['required', 'numeric', 'min:1'],
            'return_price' => ['required'],
        ];
    }
}

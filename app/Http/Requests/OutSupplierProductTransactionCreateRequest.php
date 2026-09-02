<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OutSupplierProductTransactionCreateRequest extends FormRequest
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
            'supplier_id' => 'required|integer|exists:supplier,id',

            'products' => 'required|array|min:1',
            'products.*.product_id' => 'required|integer|exists:product,id',
            // `real_quantity` is the only genuine input here - the hand count
            // done with the vendor. Everything else (sold/differences
            // quantities and all four money lanes) is derived from it plus
            // server-read product data in the controller (issue #84), so the
            // payload no longer gets a say in the numbers the payout rests on.
            'products.*.real_quantity' => 'required|integer|min:0',
            'products.*.declaration' => 'nullable|string|max:32',
        ];
    }

    public function messages(): array
    {
        return [
            'supplier_id.required' => 'Supplier wajib dipilih.',
            'supplier_id.exists' => 'Supplier tidak ditemukan di database.',

            'products.required' => 'Daftar produk tidak boleh kosong.',
            'products.min' => 'Minimal harus ada 1 produk untuk disimpan.',

            'products.*.product_id.required' => 'Produk wajib dipilih.',
            'products.*.product_id.exists' => 'Produk tidak valid.',

            'products.*.real_quantity.required' => 'Jumlah stok nyata harus diisi.',
            'products.*.real_quantity.integer' => 'Jumlah stok nyata harus berupa angka.',
            'products.*.real_quantity.min' => 'Jumlah stok nyata tidak boleh negatif.',

            'products.*.declaration.max' => 'Deklarasi maksimal 32 karakter.',
        ];
    }
}

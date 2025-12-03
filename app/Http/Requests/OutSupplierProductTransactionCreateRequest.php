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
            'products.*.sold_quantity' => 'required|integer|min:0',
            'products.*.real_quantity' => 'required|integer|min:0',
            'products.*.differences_quantity' => 'required|integer',
            'products.*.sold_bruto' => 'required|numeric|min:0',
            'products.*.real_bruto' => 'required|numeric|min:0',
            'products.*.differences_bruto' => 'required|numeric',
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

            'products.*.sold_quantity.required' => 'Jumlah terjual harus diisi.',
            'products.*.sold_quantity.integer' => 'Jumlah terjual harus berupa angka.',
            'products.*.sold_quantity.min' => 'Jumlah terjual tidak boleh negatif.',

            'products.*.real_quantity.required' => 'Jumlah stok nyata harus diisi.',
            'products.*.real_quantity.integer' => 'Jumlah stok nyata harus berupa angka.',
            'products.*.real_quantity.min' => 'Jumlah stok nyata tidak boleh negatif.',

            'products.*.differences_quantity.required' => 'Selisih stok harus diisi.',
            'products.*.differences_quantity.integer' => 'Selisih stok harus berupa angka.',

            'products.*.sold_bruto.required' => 'Nilai bruto penjualan harus diisi.',
            'products.*.sold_bruto.numeric' => 'Nilai bruto penjualan harus berupa angka.',

            'products.*.real_bruto.required' => 'Nilai bruto nyata harus diisi.',
            'products.*.real_bruto.numeric' => 'Nilai bruto nyata harus berupa angka.',

            'products.*.differences_bruto.required' => 'Nilai bruto selisih harus diisi.',
            'products.*.differences_bruto.numeric' => 'Nilai bruto selisih harus berupa angka.',

            'products.*.declaration.max' => 'Deklarasi maksimal 32 karakter.',
        ];
    }
}

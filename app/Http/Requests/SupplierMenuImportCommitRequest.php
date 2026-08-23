<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SupplierMenuImportCommitRequest extends FormRequest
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
    public function rules(): array
    {
        return [
            'items' => 'required|array|min:1',
            'items.*.action' => 'required|in:update,create,skip',
            'items.*.supplier_id' => 'required|integer|exists:supplier,id',
            'items.*.product_id' => 'required_if:items.*.action,update|nullable|integer|exists:product,id',
            'items.*.name' => 'required_if:items.*.action,create|nullable|string|max:255',
            'items.*.category_id' => 'required_if:items.*.action,create|nullable|integer|exists:product_category,id',
            'items.*.price' => 'required_unless:items.*.action,skip|nullable|numeric|min:1',
            'items.*.barcode_quota' => 'nullable|integer|min:1',
            'items.*.stock_quantity' => 'nullable|integer|min:0',
        ];
    }

    public function messages(): array
    {
        return [
            'items.required' => 'Tidak ada data untuk disimpan.',
            'items.*.action.in' => 'Aksi baris tidak valid.',
            'items.*.supplier_id.exists' => 'Supplier tidak ditemukan.',
            'items.*.product_id.required_if' => 'Item existing wajib punya product_id.',
            'items.*.name.required_if' => 'Nama item baru wajib diisi.',
            'items.*.category_id.required_if' => 'Kategori item baru wajib diisi.',
            'items.*.price.required_unless' => 'Harga wajib diisi.',
        ];
    }
}

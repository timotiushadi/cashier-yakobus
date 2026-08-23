<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SupplierCreateRequest extends FormRequest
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
            'name' => 'required|string',
            'contact' => 'required|numeric',
            'address' => 'required',
            'is_special' => 'required|boolean',
            'bca_account_name' => 'required|string|max:255',
            'bca_account_number' => 'required|numeric|max_digits:10',
            'charity_rate' => 'required|integer|min:0|max:10',
            'year' => 'required|integer|min:2000',
            'no' => [
                'required',
                'integer',
                Rule::unique('supplier', 'no')->where('year', $this->input('year', now()->year)),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama pemasok wajib diisi.',
            'name.string' => 'Nama pemasok harus berupa teks.',

            'contact.required' => 'Kontak pemasok wajib diisi.',
            'contact.numeric' => 'Kontak pemasok harus berupa angka.',

            'address.required' => 'Alamat pemasok wajib diisi.',

            'is_special.required' => 'Status spesial wajib diisi.',
            'is_special.boolean' => 'Status spesial harus berupa nilai true atau false.',

            'bca_account_name.required' => 'Nama akun BCA wajib diisi.',
            'bca_account_name.string' => 'Nama akun BCA harus berupa teks.',
            'bca_account_name.max' => 'Nama akun BCA tidak boleh lebih dari 255 karakter.',

            'bca_account_number.required' => 'Nomor rekening BCA wajib diisi.',
            'bca_account_number.numeric' => 'Nomor rekening BCA harus berupa angka.',
            'bca_account_number.max_digits' => 'Nomor rekening BCA tidak boleh lebih dari 10 digit.',

            'charity_rate.required' => 'Persentase donasi wajib diisi.',
            'charity_rate.integer' => 'Persentase donasi harus berupa angka.',
            'charity_rate.min' => 'Persentase donasi tidak boleh kurang dari 0%.',
            'charity_rate.max' => 'Persentase donasi tidak boleh lebih dari 10%.',

            'year.required' => 'Tahun wajib diisi.',
            'year.integer' => 'Tahun harus berupa angka.',
            'year.min' => 'Tahun tidak boleh kurang dari 2000.',

            'no.required' => 'Nomor pemasok wajib diisi.',
            'no.integer' => 'Nomor pemasok harus berupa angka.',
            'no.unique' => 'Nomor pemasok ini sudah dipakai vendor lain di tahun yang sama.',
        ];
    }
}

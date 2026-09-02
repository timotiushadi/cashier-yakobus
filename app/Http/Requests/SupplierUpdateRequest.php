<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SupplierUpdateRequest extends FormRequest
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
            'id' => 'nullable|integer',
            'name' => 'required|string|max:255',
            'contact' => 'required_if:id,!1,!60|nullable|string|max:255',
            'address' => 'required_if:id,!1,!60|nullable|string|max:255',
            'charity_rate' => 'required_if:id,!1,!60|nullable|integer|min:0',
            'year' => 'nullable|integer|min:2000|max:2100',
            'no' => [
                'required',
                Rule::unique('supplier', 'no')
                    ->where('year', $this->input('year', now()->year))
                    ->ignore($this->route('supplier')),
            ],
            'bca_account_name' => 'required_if:id,!73,!74|nullable|string|max:255',
            'bca_account_number' => 'required_if:id,!73,!74|nullable|numeric',
            'is_active' => 'nullable|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'The name field is required.',
            'contact.required_if' => 'The contact field is required unless the supplier ID is 1 or 60.',
            'address.required_if' => 'The address field is required unless the supplier ID is 1 or 60.',
            'charity_rate.required_if' => 'The charity rate is required unless the supplier ID is 1 or 60.',
            'year.integer' => 'The year must be an integer.',
            'year.min' => 'The year must be at least 2000.',
            'year.max' => 'The year may not be greater than 2100.',
            'no.required' => 'The no field is required.',
            'no.unique' => 'Nomor pemasok ini sudah dipakai vendor lain di tahun yang sama.',
            'bca_account_name.required_if' => 'The BCA account name is required unless the supplier ID is 1 or 60.',
            'bca_account_number.required_if' => 'The BCA account number is required unless the supplier ID is 1 or 60.',
            'bca_account_number.numeric' => 'The BCA account number must be numeric.',
            'charity_rate.integer' => 'The charity rate must be an integer.',
            'charity_rate.min' => 'The charity rate must be at least 0.',
        ];
    }
}

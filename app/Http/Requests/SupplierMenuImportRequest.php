<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SupplierMenuImportRequest extends FormRequest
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
            'file' => 'required|file|mimes:csv,txt,xlsx|max:4096',
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'File menu wajib diunggah.',
            'file.file' => 'File tidak valid.',
            'file.mimes' => 'File harus berformat csv, txt, atau xlsx.',
            'file.max' => 'Ukuran file maksimal 4MB.',
        ];
    }
}

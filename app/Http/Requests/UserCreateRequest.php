<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;

class UserCreateRequest extends FormRequest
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
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email|max:255',
            'password' => 'required_with:confirm_password|string|min:8',
            'confirm_password' => 'required|min:8|same:password|string',
            'role' => 'required|string',
        ];
    }

    /**
     * Customize the error messages.
     *
     * @return array
     */
    public function messages()
    {
        return [
            'confirm_password.same' => 'The password confirmation does not match.',
            'confirm_password.min' => 'The password confirmation must be at least 8 characters long.',
            'email.unique' => 'This email is already registered.',
            // Add other custom error messages if needed
        ];
    }
}

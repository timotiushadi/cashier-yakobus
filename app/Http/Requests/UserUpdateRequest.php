<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserUpdateRequest extends FormRequest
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
        $userId = $this->route('user'); // Get user ID from the route parameter (adjust based on your route)

        return [
            'name' => 'required|string|max:255',
            'email' => [
                'required',
                'email',
                Rule::unique('users', 'email')->ignore($userId), // Ignore current user's email
                'max:255'
            ],
            'password' => 'nullable|string|min:8|required_with:confirm_password',
            'confirm_password' => 'nullable|min:8|same:password|string',
            'role' => 'required',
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
            'name.required' => 'The name field is required.',
            'name.string' => 'The name must be a valid string.',
            'name.max' => 'The name must not exceed 255 characters.',

            'email.required' => 'The email field is required.',
            'email.email' => 'Please enter a valid email address.',
            'email.unique' => 'This email is already registered.',
            'email.max' => 'The email must not exceed 255 characters.',

            'password.required_with' => 'The password field is required when confirming the password.',
            'password.string' => 'The password must be a valid string.',
            'password.min' => 'The password must be at least 8 characters long.',

            'confirm_password.required' => 'Please confirm your password.',
            'confirm_password.min' => 'The password confirmation must be at least 8 characters long.',
            'confirm_password.same' => 'The password confirmation does not match.',

            'role.required' => 'The role field is required.',
        ];
    }
}

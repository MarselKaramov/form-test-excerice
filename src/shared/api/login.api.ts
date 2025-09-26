export interface LoginRequestBody {
    email: string;
    password: string;
}

export interface Login2FAResponse {
    status: '2fa_required';
    tempToken: string;
    previewCode?: string;
}

export async function login(body: LoginRequestBody): Promise<Login2FAResponse> {
    const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data?.message || 'Login error');
    }
    return data as Login2FAResponse;
}

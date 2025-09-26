export interface VerifyRequestBody {
    tempToken: string;
    code: string;
}

export interface VerifyResponse {
    token: string;
}

export async function verify(body: VerifyRequestBody): Promise<VerifyResponse> {
    const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data?.message || 'Verify error');
    }
    return data as VerifyResponse;
}

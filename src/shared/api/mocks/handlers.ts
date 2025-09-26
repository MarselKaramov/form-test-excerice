import { http, HttpResponse } from 'msw';

type LoginBody = {
    email: string;
    password: string;
};

type VerifyBody = {
    tempToken: string;
    code: string;
};

const tempSessions = new Map<string, { email: string; code: string }>();

function generateSixDigitCode(): string {
    const n = Math.floor(Math.random() * 1000000);
    return n.toString().padStart(6, '0');
}

function issueJwt(email: string): string {
    const base = btoa(JSON.stringify({ sub: email, iat: Date.now() }));
    return `jwt-${base}`;
}

export const handlers = [
    http.post('/api/login', async ({ request }) => {
        const body = (await request.json()) as LoginBody;
        if (!body?.email || !body?.password) {
            return HttpResponse.json({ message: 'Email и пароль обязательны' }, { status: 400 });
        }

        const code = generateSixDigitCode();
        const tempToken = crypto.randomUUID();
        tempSessions.set(tempToken, { email: body.email, code });

        return HttpResponse.json({ status: '2fa_required', tempToken, previewCode: code }, { status: 200 });
    }),

    http.post('/api/verify', async ({ request }) => {
        const body = (await request.json()) as VerifyBody;
        if (!body?.tempToken || !body?.code) {
            return HttpResponse.json({ message: 'tempToken и code обязательны' }, { status: 400 });
        }
        const session = tempSessions.get(body.tempToken);
        if (!session) {
            return HttpResponse.json({ message: 'Сессия не найдена или истекла' }, { status: 401 });
        }
        if (session.code !== body.code) {
            return HttpResponse.json({ message: 'Неверный код' }, { status: 401 });
        }
        tempSessions.delete(body.tempToken);
        const token = issueJwt(session.email);
        return HttpResponse.json({ token }, { status: 200 });
    }),

    http.get('/api/me', async ({ request }) => {
        const auth = request.headers.get('authorization') ?? '';
        const prefix = 'Bearer ';
        if (!auth.startsWith(prefix)) {
            return HttpResponse.json({ message: 'Требуется авторизация' }, { status: 401 });
        }
        const token = auth.slice(prefix.length);
        if (!token.startsWith('jwt-')) {
            return HttpResponse.json({ message: 'Невалидный токен' }, { status: 401 });
        }
        const payloadB64 = token.replace('jwt-', '');
        let email = 'user@example.com';
        try {
            try {
                const decoded = JSON.parse(atob(payloadB64));
                email = decoded.sub ?? email;
            } catch {
                /* empty */
            }
            return HttpResponse.json({ email }, { status: 200 });
        } catch {
            return HttpResponse.json({ message: 'Ошибка при обработке токена' }, { status: 400 });
        }
    }),
];

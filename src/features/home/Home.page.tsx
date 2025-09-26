import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/shared/model/routes';

export default function HomePage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate(ROUTES.LOGIN);
            return;
        }
        (async () => {
            try {
                const res = await fetch('/api/me', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data?.message || 'Auth error');
                setEmail(data.email);
            } catch (e) {
                const message = e instanceof Error ? e.message : 'Unknown error';
                setError(message);
                navigate(ROUTES.LOGIN);
            }
        })();
    }, [navigate]);

    if (error) return <div style={{ color: 'tomato' }}>{error}</div>;
    if (!email) return <div>Loading...</div>;
    return <div>HOMEPAGE. You are: {email}</div>;
}

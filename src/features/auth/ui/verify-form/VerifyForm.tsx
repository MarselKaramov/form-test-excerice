import Input from '@/shared/ui/kit/input/Input';
import Button from '@/shared/ui/kit/button/Button';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/shared/model/routes';
import { useMutation } from 'react-query';
import { verify } from '@/shared/api/verify.api';
import { useForm, type SubmitHandler } from 'react-hook-form';

import s from './VerifyForm.module.css';

type VerifyFormInput = {
    d0: string;
    d1: string;
    d2: string;
    d3: string;
    d4: string;
    d5: string;
};

export default function VerifyForm() {
    const navigate = useNavigate();
    const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
    const [error, setError] = useState<string | null>(null);

    const mutation = useMutation(verify, {
        onSuccess: (data) => {
            localStorage.setItem('token', data.token);
            sessionStorage.removeItem('tempToken');
            navigate(ROUTES.HOME);
        },
        onError: (err: unknown) => {
            const message = err instanceof Error ? err.message : 'Verify error';
            setError(message);
        },
    });

    const { register, handleSubmit, setValue } = useForm<VerifyFormInput>({
        defaultValues: { d0: '', d1: '', d2: '', d3: '', d4: '', d5: '' },
    });

    useEffect(() => {
        inputsRef.current[0]?.focus();
    }, []);

    function onKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
        if (e.key === 'Backspace' && !inputsRef.current[index]?.value && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
    }

    const onSubmit: SubmitHandler<VerifyFormInput> = (form) => {
        setError(null);
        const code = `${form.d0}${form.d1}${form.d2}${form.d3}${form.d4}${form.d5}`;
        if (code.length !== 6) {
            setError('Введите 6-значный код');
            return;
        }
        const tempToken = sessionStorage.getItem('tempToken');
        if (!tempToken) {
            setError('Нет временного токена. Сначала войдите.');
            return;
        }
        mutation.mutate({ tempToken, code });
    };

    return (
        <form
            className={s.form}
            onSubmit={handleSubmit(onSubmit)}
        >
            <div className={s.logoWrap}>
                <img
                    src='../../../../public/GoBack.svg'
                    alt='goback'
                    onClick={() => navigate(-1)}
                    className={s.form__goBack}
                />
                <img
                    src='../../../../public/Logo.svg'
                    alt='logo'
                    className={s.form__logo}
                />
            </div>
            <h1 className={s.form__title}>Two-Factor Authentication</h1>
            <p className={s.form__text}>
                Enter the 6-digit code from the Google <br />
                Authenticator app
            </p>
            <div className={s.form__actions}>
                <div className={s.form__code}>
                    {(['d0', 'd1', 'd2', 'd3', 'd4', 'd5'] as Array<keyof VerifyFormInput>).map((name, i) => {
                        const { ref, onChange, ...rest } = register(name, {
                            required: true,
                            maxLength: 1,
                            pattern: /\d/,
                        });
                        return (
                            <Input
                                key={name}
                                className={s.form__codeInput}
                                type='text'
                                inputMode='numeric'
                                pattern='[0-9]*'
                                maxLength={1}
                                ref={(el: HTMLInputElement | null) => {
                                    inputsRef.current[i] = el;
                                    if (typeof ref === 'function') ref(el);
                                    else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = el;
                                }}
                                onChange={(e) => {
                                    const value = (e.target as HTMLInputElement).value.slice(-1);
                                    if (!/\d?/.test(value)) return;
                                    setValue(name, value, { shouldDirty: true, shouldValidate: true });
                                    onChange(e);
                                    if (value && i < 5) inputsRef.current[i + 1]?.focus();
                                }}
                                onKeyDown={(e) => onKeyDown(i, e)}
                                {...rest}
                            />
                        );
                    })}
                </div>
                <Button type='submit'>{mutation.isLoading ? '...' : 'Verify'}</Button>
            </div>
            {(error || mutation.isError) && <p style={{ color: 'tomato', marginTop: 12 }}>{error || (mutation.error as Error)?.message}</p>}
            <p className={s.form__footerText}>Get a new code in 00:45</p>
        </form>
    );
}

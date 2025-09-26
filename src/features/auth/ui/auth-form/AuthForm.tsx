import Button from '@/shared/ui/kit/button/Button';
import Input from '@/shared/ui/kit/input/Input';

import s from './AuthForm.module.css';
import type { IFormInput } from '@/shared/types/form.types';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { useMutation } from 'react-query';
import { login } from '@/shared/api/login.api';
import { useNavigate } from 'react-router';
import { ROUTES } from '@/shared/model/routes';

export default function AuthForm() {
    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<IFormInput>();

    const mutation = useMutation(login, {
        onSuccess: (data) => {
            if (data?.status === '2fa_required' && data?.tempToken) {
                sessionStorage.setItem('tempToken', data.tempToken);
                if (data.previewCode) console.info('2FA code:', data.previewCode);
                navigate(ROUTES.VERIFY);
            }
        },
    });

    const onSubmit: SubmitHandler<IFormInput> = (form) => {
        mutation.mutate({ email: form.email, password: form.password });
    };

    return (
        <form
            className={s.form}
            onSubmit={handleSubmit(onSubmit)}
        >
            <img
                src='../../../../public/Logo.svg'
                alt='logo'
                className={s.form__logo}
            />
            <p className={s.form__text}>
                Sign in to your account to <br /> continue
            </p>
            <div className={s.form__actions}>
                <Input
                    type='text'
                    placeholder='Email'
                    {...register('email', {
                        required: 'Введите email',
                        pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: 'Неверный формат email',
                        },
                    })}
                />
                {errors.email && <p style={{ color: 'tomato' }}>{errors.email.message}</p>}
                <Input
                    type='password'
                    placeholder='Password'
                    {...register('password', {
                        required: 'Введите пароль',
                        minLength: { value: 6, message: 'Минимум 6 символов' },
                    })}
                />
                {errors.password && <p style={{ color: 'tomato', marginTop: 8 }}>{errors.password.message}</p>}
                <Button type='submit'>{mutation.isLoading ? '...' : 'Log in'}</Button>
            </div>
            {mutation.isError && <p style={{ color: 'tomato', marginTop: 12 }}>{(mutation.error as Error)?.message ?? 'Login error'}</p>}
        </form>
    );
}

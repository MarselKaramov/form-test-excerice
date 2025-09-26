import React from 'react';
import s from './input.module.css';

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
    className?: string;
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type = 'text', onChange, ...props }, ref) => {
    return (
        <input
            ref={ref}
            className={`${s.input}${className ? ` ${className}` : ''}`}
            type={type}
            onChange={onChange}
            {...props}
        />
    );
});

export default Input;

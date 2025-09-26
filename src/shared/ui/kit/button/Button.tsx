import React from 'react';
import s from './button.module.css';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    className?: string;
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, type = 'button', children, ...props }, ref) => {
    return (
        <button
            ref={ref}
            type={type}
            className={`${s.button}${className ? ` ${className}` : ''}`}
            {...props}
        >
            {children}
        </button>
    );
});

export default Button;

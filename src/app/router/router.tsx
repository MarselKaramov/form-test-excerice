import { createBrowserRouter } from 'react-router';
import App from '../App';
import Providers from '../Providers';
import { ROUTES } from '@/shared/model/routes';

export const router = createBrowserRouter([
    {
        element: (
            <Providers>
                <App />
            </Providers>
        ),
        children: [
            {
                path: ROUTES.HOME,
                lazy: async () => {
                    const module = await import('../../features/home/Home.page');
                    return { Component: module.default };
                },
            },
            {
                path: ROUTES.LOGIN,
                lazy: async () => {
                    const module = await import('../../features/auth/Auth.page');
                    return { Component: module.default };
                },
            },
            {
                path: ROUTES.VERIFY,
                lazy: async () => {
                    const module = await import('../../features/auth/Verify.page');
                    return { Component: module.default };
                },
            },
        ],
    },
]);

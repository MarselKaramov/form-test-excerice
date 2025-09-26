import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { RouterProvider } from 'react-router';
import { router } from './app/router/router';

async function enableMocking() {
    if (import.meta.env.MODE !== 'development') return;
    const { worker } = await import('./shared/api/mocks/browser');
    await worker.start({
        serviceWorker: {
            url: '/mockServiceWorker.js',
        },
    });
}

enableMocking().finally(() => {
    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <RouterProvider router={router} />
        </StrictMode>
    );
});

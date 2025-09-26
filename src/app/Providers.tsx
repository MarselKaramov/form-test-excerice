import { queryClient } from '@/shared/api/queryClient';
import { QueryClientProvider } from 'react-query';

export default function Providers({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

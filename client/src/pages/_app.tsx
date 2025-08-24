import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import Layout from '@/components/Layout';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

export default function App({ Component, pageProps }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <Layout>
        <Component {...pageProps} />
      </Layout>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1A1F26',
            color: '#E1E8ED',
            border: '1px solid #2A3139',
          },
          success: {
            iconTheme: {
              primary: '#00C853',
              secondary: '#1A1F26',
            },
          },
          error: {
            iconTheme: {
              primary: '#F91C3D',
              secondary: '#1A1F26',
            },
          },
        }}
      />
    </QueryClientProvider>
  );
}
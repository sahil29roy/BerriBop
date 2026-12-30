import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { SplashView } from '../src/components/splash/SplashView';

const SPLASH_DURATION_MS = 1400;

export default function Index() {
  const router = useRouter();
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (hasNavigatedRef.current) {
        return;
      }

      hasNavigatedRef.current = true;
      router.replace('/(auth)/welcome');
    }, SPLASH_DURATION_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [router]);

  return <SplashView />;
}

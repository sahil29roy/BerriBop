import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { SplashView } from '../src/components/splash/SplashView';
import { getOnboardingProfile } from '../src/services/onboardingRepository';

const SPLASH_DURATION_MS = 1400;

export default function Index() {
  const router = useRouter();
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    let isMounted = true;
    let targetRoute: '/(tabs)/home' | '/(auth)/welcome' = '/(auth)/welcome';

    getOnboardingProfile()
      .then((profile) => {
        if (isMounted && profile?.completed) {
          targetRoute = '/(tabs)/home';
        }
      })
      .catch((err: unknown) => {
        console.error('Failed to check onboarding state:', err);
      });

    const timer = setTimeout(() => {
      if (!isMounted || hasNavigatedRef.current) {
        return;
      }

      hasNavigatedRef.current = true;
      router.replace(targetRoute);
    }, SPLASH_DURATION_MS);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [router]);

  return <SplashView />;
}

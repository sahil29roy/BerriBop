import { useCallback, useState } from 'react';
import {
  ensureChildProfileFromOnboarding,
  updateChildProfile,
} from '../repositories/childProfileRepository';
import { ChildProfile, UpdateChildProfileInput } from '../types/profile';

export function useChildProfile() {
  const [profile, setProfile] = useState<ChildProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const active = await ensureChildProfileFromOnboarding();
      setProfile(active);
    } catch (err: unknown) {
      console.error('Failed to load child profile:', err);
      setError('Could not load your profile right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  const saveProfileUpdates = useCallback(
    async (updates: UpdateChildProfileInput): Promise<boolean> => {
      if (!profile) {
        return false;
      }

      setSaving(true);
      setError(null);
      try {
        const updated = await updateChildProfile(profile.id, updates);
        setProfile(updated);
        return true;
      } catch (err: unknown) {
        console.error('Failed to update child profile:', err);
        setError('Could not save your profile changes.');
        return false;
      } finally {
        setSaving(false);
      }
    },
    [profile]
  );

  return {
    profile,
    loading,
    saving,
    error,
    loadProfile,
    saveProfileUpdates,
  };
}

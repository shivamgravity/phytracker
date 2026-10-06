import { useState, useEffect } from 'react';

export type AvatarColor = 'slate' | 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet' | 'cyan';
export type AvatarIcon = 'User' | 'Cat' | 'Dog' | 'Ghost' | 'Bot' | 'Zap' | 'Rocket' | 'Coffee';

export type BannerColor = 'default' | 'ocean' | 'sunset' | 'aurora' | 'midnight';

export interface UserProfile {
  name: string;
  bio: string;
  avatarColor: AvatarColor;
  avatarIcon: AvatarIcon;
  bannerColor: BannerColor;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Local User',
  bio: 'Exploring PhyTracker 🚀',
  avatarColor: 'slate',
  avatarIcon: 'User',
  bannerColor: 'default'
};

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    const stored = localStorage.getItem('user-profile');
    if (stored) {
      try {
        setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(stored) });
      } catch (e) {
        console.error('Failed to parse user profile');
      }
    }
  }, []);

  const updateProfile = (updates: Partial<UserProfile>) => {
    const newProfile = { ...profile, ...updates };
    setProfile(newProfile);
    localStorage.setItem('user-profile', JSON.stringify(newProfile));
    
    // Dispatch a custom event so other components (like Navbar) can sync instantly
    window.dispatchEvent(new Event('user-profile-updated'));
  };

  // Sync state if another component updates it
  useEffect(() => {
    const handleSync = () => {
      const stored = localStorage.getItem('user-profile');
      if (stored) {
        try {
          setProfile({ ...DEFAULT_PROFILE, ...JSON.parse(stored) });
        } catch (e) {}
      }
    };
    window.addEventListener('user-profile-updated', handleSync);
    return () => window.removeEventListener('user-profile-updated', handleSync);
  }, []);

  return { profile, updateProfile };
}

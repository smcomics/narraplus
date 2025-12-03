import { firestore } from '@/firebase';
import { UserProfile } from '@/types/profile.type';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useAuth } from './AuthProvider';

type ProfileContext = {
  profile: UserProfile | undefined;
  isPremium: boolean;
  updateProfile: (updatedProfile: Partial<UserProfile>) => Promise<void>;
};

export const ProfileContext = createContext<ProfileContext>(
  {} as ProfileContext
);

export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<UserProfile | undefined>();
  const { user } = useAuth();

  const fetchUserProfile = () => {
    if (!user) return;

    const userRef = doc(firestore, 'users', user?.uid);
    return onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        setProfile({ id: snapshot.id, ...snapshot.data() } as UserProfile);
      }
    });
  };

  useEffect(() => {
    if (!user) return;

    const unsubscribe = fetchUserProfile();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [user]);

  const isPremium =
    profile?.subscription?.status === 'active' &&
    profile?.subscription?.plan !== 'Free';

  const updateProfile = async (updatedProfile: Partial<UserProfile>) => {
    if (!user) return;

    const userRef = doc(firestore, 'users', user.uid);

    try {
      await updateDoc(userRef, updatedProfile);
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  };

  return (
    <ProfileContext.Provider value={{ profile, isPremium, updateProfile }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => useContext(ProfileContext);

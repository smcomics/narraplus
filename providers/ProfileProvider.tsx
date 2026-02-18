import { firestore } from "@/firebase";
import { UserProfile } from "@/types/profile.type";
import { UserSubscription } from "@/types/subscription.type";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./AuthProvider";

type ProfileContext = {
  profile: UserProfile | undefined;
  isPremium: boolean;
  updateProfile: (updatedProfile: Partial<UserProfile>) => Promise<void>;
};

export const ProfileContext = createContext<ProfileContext>(
  {} as ProfileContext,
);

export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<UserProfile | undefined>();
  const { user } = useAuth();

  const fetchUserProfile = () => {
    if (!user) return;

    const userRef = doc(firestore, "users", user.uid);
    return onSnapshot(userRef, async (snapshot) => {
      if (!snapshot.exists()) return;

      const data = { id: snapshot.id, ...snapshot.data() } as UserProfile;

      // Check coin-based subscription
      const subscription = data.subscription as UserSubscription | undefined;

      if (
        subscription?.status === "active" &&
        subscription.subscriptionMethod === "coin"
      ) {
        const now = new Date();
        const nextPaymentDate = subscription.nextPaymentDate
          ? new Date(subscription.nextPaymentDate)
          : null;

        if (nextPaymentDate && nextPaymentDate < now) {
          try {
            // Mark subscription as expired
            await updateDoc(userRef, {
              "subscription.status": "expired",
              "subscription.nextPaymentDate": null,
              "subscription.plan": "Free",
            });

            data.subscription.status = "expired";
            data.subscription.nextPaymentDate = null;
            data.subscription.plan = "Free";
          } catch (error) {
            console.error("Error updating expired coin subscription:", error);
          }
        }
      }

      setProfile(data);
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
    profile?.subscription?.status === "active" &&
    profile?.subscription?.plan !== "Free";

  const updateProfile = async (updatedProfile: Partial<UserProfile>) => {
    if (!user) return;

    const userRef = doc(firestore, "users", user.uid);

    try {
      await updateDoc(userRef, updatedProfile);
    } catch (error) {
      console.error("Error updating profile:", error);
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

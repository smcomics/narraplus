import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from "expo-audio";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

const STORAGE_KEY = "bg_music_enabled";
const VOLUME_KEY = "bg_music_volume";

const TRACKS = [
  { source: require("@/assets/sound/1.mp3"), name: "Better Days" },
  { source: require("@/assets/sound/2.mp3"), name: "Is This Love" },
  { source: require("@/assets/sound/3.mp3"), name: "Have It All" },
  { source: require("@/assets/sound/4.mp3"), name: "All For You" },
  { source: require("@/assets/sound/5.mp3"), name: "Deep Night" },
  { source: require("@/assets/sound/6.mp3"), name: "Space Moon" },
] as const;

const randomIndex = (exclude?: number) => {
  let i = Math.floor(Math.random() * TRACKS.length);
  if (exclude !== undefined && TRACKS.length > 1) {
    while (i === exclude) i = Math.floor(Math.random() * TRACKS.length);
  }
  return i;
};

type Ctx = {
  enabled: boolean;
  volume: number;
  playingNow: string;
  setEnabled: (v: boolean) => Promise<void>;
  setVolume: (v: number) => Promise<void>;
};

const C = createContext<Ctx | null>(null);

export function BackgroundAudioProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [enabled, setEnabledState] = useState(true);
  const [volume, setVolumeState] = useState(0.25);
  const [ready, setReady] = useState(false);
  const [trackIndex, setTrackIndex] = useState(() => randomIndex());

  const player = useAudioPlayer(TRACKS[trackIndex].source);
  const status = useAudioPlayerStatus(player);

  const lastIndexRef = useRef(trackIndex);

  useEffect(() => {
    (async () => {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: false,
        interruptionMode: "mixWithOthers",
      });

      const [savedEnabled, savedVolume] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(VOLUME_KEY),
      ]);

      setEnabledState(savedEnabled !== "false");
      if (savedVolume) setVolumeState(Number(savedVolume));

      setReady(true);
    })();
  }, []);

  const play = () => {
    player.volume = volume;
    player.play();
  };

  useEffect(() => {
    if (!ready || !status.isLoaded) return;

    if (enabled) play();
    else player.pause();
  }, [enabled, ready, status.isLoaded, volume]);

  useEffect(() => {
    if (!ready || !enabled) return;
    play();
  }, [trackIndex]);

  useEffect(() => {
    if (!enabled || !status.didJustFinish) return;

    const next = randomIndex(lastIndexRef.current);
    lastIndexRef.current = next;
    setTrackIndex(next);
  }, [status.didJustFinish, enabled]);

  const setEnabled = async (v: boolean) => {
    setEnabledState(v);
    await AsyncStorage.setItem(STORAGE_KEY, String(v));
  };

  const setVolume = async (v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    setVolumeState(clamped);
    await AsyncStorage.setItem(VOLUME_KEY, String(clamped));
    player.volume = clamped;
  };

  const value = useMemo(
    () => ({
      enabled,
      volume,
      playingNow: TRACKS[trackIndex].name,
      setEnabled,
      setVolume,
    }),
    [enabled, volume, trackIndex],
  );

  return <C.Provider value={value}>{children}</C.Provider>;
}

export const useBackgroundAudio = () => {
  const ctx = useContext(C);
  if (!ctx)
    throw new Error(
      "useBackgroundAudio must be used inside BackgroundAudioProvider",
    );
  return ctx;
};

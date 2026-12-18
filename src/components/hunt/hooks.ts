import { useCallback, useEffect, useRef, useState } from "react";

/** The current time, or null until the page is running on the phone. `from` pretends it's another time. */
export function useNow(from?: number) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const shift = from === undefined ? 0 : from - Date.now();
    const tick = () => setNow(Date.now() + shift);
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [from]);
  return now;
}

/** Like useState, but remembered on this phone. */
export function useRemembered<T>(key: string, initial: T) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved !== null) setValue(JSON.parse(saved) as T);
    } catch {
      // Storage blocked or unreadable: start fresh.
    }
  }, [key]);
  const remember = useCallback(
    (next: T) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Ignore: it just won't be remembered.
      }
    },
    [key],
  );
  return [value, remember] as const;
}

export type Location = { lat: number; lng: number; accuracy: number };
export type LocationStatus = "off" | "finding" | "on" | "blocked" | "unavailable";

export function useLocation() {
  const [location, setLocation] = useState<Location | null>(null);
  const [status, setStatus] = useState<LocationStatus>("off");
  const watch = useRef<number | null>(null);

  const stop = () => {
    if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
    watch.current = null;
  };
  useEffect(() => stop, []);

  const start = () => {
    if (!("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }
    stop();
    setStatus("finding");
    watch.current = navigator.geolocation.watchPosition(
      ({ coords }) => {
        setLocation({ lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy });
        setStatus("on");
      },
      (error) => {
        setLocation(null);
        setStatus(error.code === error.PERMISSION_DENIED ? "blocked" : "unavailable");
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 },
    );
  };
  return { location, status, start };
}

/** Opens the phone's share menu, or copies the link where there isn't one. */
export function useShare() {
  const [copied, setCopied] = useState(false);
  const share = async (text: string) => {
    const url = `${window.location.origin}/hunt`;
    if (navigator.share) {
      await navigator.share({ title: "Kris Krafts Treasure Hunt", text, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`).then(
      () => setCopied(true),
      () => {},
    );
  };
  return { share, copied };
}

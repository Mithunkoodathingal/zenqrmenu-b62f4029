import { useCallback, useState } from "react";

export interface Coords {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export function useCurrentLocation() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback((): Promise<Coords> => {
    return new Promise((resolve, reject) => {
      if (!("geolocation" in navigator)) {
        const msg = "Geolocation is not supported by this browser";
        setError(msg);
        reject(new Error(msg));
        return;
      }
      setLoading(true);
      setError(null);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLoading(false);
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          });
        },
        (err) => {
          setLoading(false);
          const msg = err.message || "Could not fetch your location";
          setError(msg);
          reject(new Error(msg));
        },
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 30_000 }
      );
    });
  }, []);

  return { request, loading, error };
}

/** Polling variant for delivery-partner live location. Callback receives
 * current coords every `intervalMs`. Stop by calling the returned function. */
export function watchLocation(
  onUpdate: (c: Coords) => void,
  onError?: (e: Error) => void,
  intervalMs = 10_000
) {
  if (!("geolocation" in navigator)) {
    onError?.(new Error("Geolocation not supported"));
    return () => {};
  }
  let stopped = false;
  const tick = () => {
    if (stopped) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (stopped) return;
        onUpdate({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      (err) => onError?.(new Error(err.message)),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 5_000 }
    );
  };
  tick();
  const id = window.setInterval(tick, intervalMs);
  return () => {
    stopped = true;
    window.clearInterval(id);
  };
}

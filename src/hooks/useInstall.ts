import { useEffect, useState } from 'react';

interface InstallEvent extends Event {
  prompt(): Promise<void>;
}

/** 'button' = Android/Chrome khud install kar sakta hai, 'ios' = Share se karna parta hai. */
export function useInstall() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone =
      matchMedia('(display-mode: standalone)').matches ||
      ('standalone' in navigator && navigator.standalone === true);
    const isIos =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIos(isIos && !standalone);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onDone = () => setEvent(null);
    addEventListener('beforeinstallprompt', onPrompt);
    addEventListener('appinstalled', onDone);
    return () => {
      removeEventListener('beforeinstallprompt', onPrompt);
      removeEventListener('appinstalled', onDone);
    };
  }, []);

  const install = async () => {
    await event?.prompt();
    setEvent(null);
  };
  return { mode: event ? ('button' as const) : ios ? ('ios' as const) : null, install };
}

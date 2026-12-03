
import { useEffect } from "react";
import { getMessaging, onMessage, isSupported } from "firebase/messaging";
import { firebaseApp } from "./lib/firebase";

function PushForegroundListener() {
  useEffect(() => {
    let unsubscribe;

    async function iniciarReceptor() {
      try {
        if (!("Notification" in window)) return;
        if (Notification.permission !== "granted") return;
        if (!("serviceWorker" in navigator)) return;

        const compatible = await isSupported();
        if (!compatible) return;

        const registro = await navigator.serviceWorker.ready;
        const messaging = getMessaging(firebaseApp);

        unsubscribe = onMessage(messaging, async (payload) => {
          const titulo =
            payload.data?.title ||
            payload.notification?.title ||
            "LIGAS NAVOLATO";

          const opciones = {
            body:
              payload.data?.body ||
              payload.notification?.body ||
              "Tenemos novedades para ti.",
            icon: "/pwa-192x192.png",
            badge: "/pwa-192x192.png",
          };

          await registro.showNotification(titulo, opciones);
        });
      } catch (error) {
        console.error(
          "Error al recibir notificaciones:",
          error
        );
      }
    }

    iniciarReceptor();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return null;
}

export default PushForegroundListener;

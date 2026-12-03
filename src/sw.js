
import { clientsClaim } from "workbox-core";

import {
  precacheAndRoute,
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
} from "workbox-precaching";

import {
  NavigationRoute,
  registerRoute,
} from "workbox-routing";

import { initializeApp } from "firebase/app";

import {
  getMessaging,
  onBackgroundMessage,
} from "firebase/messaging/sw";

// Configuración de Firebase
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Inicializar Firebase
const firebaseApp = initializeApp(firebaseConfig);
const messaging = getMessaging(firebaseApp);

// Configuración de Workbox
self.skipWaiting();
clientsClaim();

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Navegación de la aplicación
if (import.meta.env.PROD) {
  registerRoute(
    new NavigationRoute(
      createHandlerBoundToURL("/index.html")
    )
  );
}

// Recibir notificaciones en segundo plano
onBackgroundMessage(messaging, (payload) => {
  // Evitar mostrar dos veces las notificaciones
  // que ya contienen información de notificación.
  if (payload.notification) {
    return;
  }

  const notificationTitle =
    payload.data?.title || "LIGAS NAVOLATO";

  const notificationOptions = {
    body: payload.data?.body || "Tenemos novedades para ti.",
    icon: "/pwa-192x192.png",
    badge: "/pwa-192x192.png",
    data: payload.data || {},
  };

  self.registration.showNotification(
    notificationTitle,
    notificationOptions
  );
});

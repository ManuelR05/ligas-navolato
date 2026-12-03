
import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { firebaseApp } from "./firebase";

export async function solicitarPermisoNotificaciones() {
  try {
    if (!("Notification" in window)) {
      return {
        success: false,
        message: "Este navegador no admite notificaciones.",
      };
    }

    if (!("serviceWorker" in navigator)) {
      return {
        success: false,
        message: "Este navegador no admite service workers.",
      };
    }

    const compatible = await isSupported();

    if (!compatible) {
      return {
        success: false,
        message: "Este dispositivo no es compatible con Firebase Messaging.",
      };
    }

    const permiso = await Notification.requestPermission();

    if (permiso !== "granted") {
      return {
        success: false,
        message: "No se concedió permiso para recibir notificaciones.",
      };
    }

    const registro = await navigator.serviceWorker.ready;

    const messaging = getMessaging(firebaseApp);

    const token = await getToken(messaging, {
      vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: registro,
    });

    if (!token) {
      return {
        success: false,
        message: "No se pudo obtener el token del dispositivo.",
      };
    }

    const respuesta = await fetch("/api/push-subscribe", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ token }),
});

const datos = await respuesta.json();

if (!respuesta.ok) {
  throw new Error(datos.error || "No se pudo guardar el dispositivo.");
}

return {
  success: true,
  message: "Dispositivo registrado correctamente.",
};
  } catch (error) {
    console.error("Error al activar notificaciones:", error);

    return {
      success: false,
      message: "Ocurrió un error al activar las notificaciones.",
    };
  }
}

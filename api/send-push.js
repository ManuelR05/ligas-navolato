
import { createClient } from "@supabase/supabase-js";
import {
  cert,
  getApps,
  initializeApp,
} from "firebase-admin/app";
import { getMessaging } from "firebase-admin/messaging";
import { readFileSync } from "node:fs";
import path from "node:path";

function getFirebaseAdmin() {
  const existingApp = getApps().find(
    (app) => app.name === "ligas-navolato-admin"
  );

  if (existingApp) return existingApp;

  let serviceAccount;

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    serviceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    );
  } else {
    const filePath = path.join(
      process.cwd(),
      "ligas-navolato-firebase-adminsdk-fbsvc-813a1b391e.json"
    );

    serviceAccount = JSON.parse(
      readFileSync(filePath, "utf8")
    );
  }

  return initializeApp(
    {
      credential: cert(serviceAccount),
    },
    "ligas-navolato-admin"
  );
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Método no permitido",
    });
  }
try {
const authorization = req.headers.authorization;

if (!authorization?.startsWith("Bearer ")) {
  return res.status(401).json({
    error: "No autorizado",
  });
}

const accessToken = authorization.slice(7);

const supabaseAuth = createClient(
  process.env.SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

const {
  data: { user },
  error: authError,
} = await supabaseAuth.auth.getUser(accessToken);

if (
  authError ||
  !user ||
  user.email?.toLowerCase() !== "imdennavolato@gmail.com"
) {
  return res.status(403).json({
    error: "No tienes permisos para enviar notificaciones",
  });
}

    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { title, body } = req.body || {};

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof body !== "string" ||
      !body.trim()
    ) {
      return res.status(400).json({
        error: "Título y mensaje son obligatorios",
      });
    }

    const { data: subscriptions, error } = await supabase
      .from("push_subscriptions")
      .select("id, fcm_token")
      .eq("active", true)
.eq("id", 1);

    if (error) throw error;

    if (!subscriptions?.length) {
      return res.status(200).json({
        success: true,
        message: "No hay dispositivos registrados",
        sent: 0,
      });
    }

    const firebaseApp = getFirebaseAdmin();
    const messaging = getMessaging(firebaseApp);

    let sent = 0;
    let failed = 0;

    for (let i = 0; i < subscriptions.length; i += 500) {
      const batch = subscriptions.slice(i, i + 500);

      const response = await messaging.sendEachForMulticast({
        tokens: batch.map((item) => item.fcm_token),
        data: {
          title: title.trim(),
          body: body.trim(),
        },
        webpush: {
          headers: {
            Urgency: "high",
          },
        },
      });

      sent += response.successCount;
      failed += response.failureCount;
    }

    return res.status(200).json({
      success: true,
      message: "Proceso de envío finalizado",
      sent,
      failed,
    });
  } catch (error) {
    console.error("Error enviando notificaciones:", error);

    return res.status(500).json({
      error: "No se pudieron enviar las notificaciones",
    });
  }
}

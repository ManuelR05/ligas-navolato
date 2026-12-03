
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
    const {
      SUPABASE_URL,
      VITE_SUPABASE_ANON_KEY,
      SUPABASE_SERVICE_ROLE_KEY,
    } = process.env;

    if (
      !SUPABASE_URL ||
      !VITE_SUPABASE_ANON_KEY ||
      !SUPABASE_SERVICE_ROLE_KEY
    ) {
      throw new Error("Faltan variables de Supabase");
    }

    // 1. Verificar sesión del administrador
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "No autorizado",
      });
    }

    const accessToken = authorization.slice(7);

    const supabaseAuth = createClient(
      SUPABASE_URL,
      VITE_SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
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

    // 2. Validar título y mensaje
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

    // 3. Conectar con Supabase
    const supabase = createClient(
      SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    // 4. Recuperar TODOS los dispositivos activos
    // Se consultan en páginas de 500 para evitar el límite
    // predeterminado de resultados de Supabase.
    const subscriptions = [];
    const pageSize = 500;
    let offset = 0;

    while (true) {
      const { data, error } = await supabase
        .from("push_subscriptions")
        .select("id, fcm_token")
        .eq("active", true)
        .order("id", { ascending: true })
        .range(offset, offset + pageSize - 1);

      if (error) throw error;

      subscriptions.push(...(data || []));

      if (!data || data.length < pageSize) {
        break;
      }

      offset += pageSize;
    }

    if (!subscriptions.length) {
      return res.status(200).json({
        success: true,
        message: "No hay dispositivos registrados",
        total: 0,
        sent: 0,
        failed: 0,
        deactivated: 0,
      });
    }

    // 5. Inicializar Firebase
    const firebaseApp = getFirebaseAdmin();
    const messaging = getMessaging(firebaseApp);

    let sent = 0;
    let failed = 0;

    const invalidTokens = [];

    // 6. Enviar notificaciones en grupos de máximo 500
    for (let i = 0; i < subscriptions.length; i += 500) {
      const batch = subscriptions.slice(i, i + 500);

      const tokens = batch.map((item) => item.fcm_token);

      const response = await messaging.sendEachForMulticast({
        tokens,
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

      // 7. Identificar tokens definitivamente inválidos
      response.responses.forEach((result, index) => {
        if (!result.success) {
          const errorCode = result.error?.code;

          if (
            errorCode === "messaging/registration-token-not-registered" ||
            errorCode === "messaging/invalid-registration-token"
          ) {
            invalidTokens.push(tokens[index]);
          }
        }
      });
    }

    // 8. Desactivar tokens inválidos en Supabase
    let deactivated = 0;
    let cleanupError = false;

    for (let i = 0; i < invalidTokens.length; i += 500) {
      const tokenBatch = invalidTokens.slice(i, i + 500);

      const { data, error } = await supabase
        .from("push_subscriptions")
        .update({
          active: false,
          updated_at: new Date().toISOString(),
        })
        .in("fcm_token", tokenBatch)
        .select("id");

      if (error) {
        cleanupError = true;
        console.error(
          "Error desactivando tokens inválidos:",
          error
        );
      } else {
        deactivated += data?.length || 0;
      }
    }

    // 9. Responder con el resultado
    return res.status(200).json({
      success: true,
      message: "Proceso de envío finalizado",
      total: subscriptions.length,
      sent,
      failed,
      deactivated,
      cleanupError,
    });

  } catch (error) {
    console.error("Error enviando notificaciones:", error);

    return res.status(500).json({
      error: "No se pudieron enviar las notificaciones",
    });
  }
}

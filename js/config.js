/* ============================================================
   CONFIG — el único archivo que tenés que editar para conectar
   tus cuentas reales. Mientras DEMO_MODE sea true, todo funciona
   localmente sin ninguna cuenta (ideal para previsualizar).
   ============================================================ */
window.APP_CONFIG = {

  // ============================================================
  // PRE-LAUNCH CHECKLIST (vor Go-Live echte Werte eintragen):
  // 1. SUPABASE_URL + SUPABASE_ANON_KEY aus Supabase → Project Settings → API
  // 2. PAYMENT_LINK aus Lemon Squeezy / Stripe
  // 3. ANALYTICS.DOMAIN auf 'dexamio.app' setzen (cookie-freies Tracking)
  // 4. DEMO_MODE auf false setzen (solange Platzhalter drin stehen, schützt der Fallback vor Fehlern)
  // ============================================================
  DEMO_MODE: false,

  // Supabase → Project Settings → API
  SUPABASE_URL: 'https://pubgvpkgsgcnuhebthfb.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB1Ymd2cGtnc2djbnVoZWJ0aGZiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxODg5NTEsImV4cCI6MjExMjc2NDk1MX0.jPE25cwsptd7Vl4sdViAfPwpWHC0GMX3Oo3OkhYwNDg',

  // Lemon Squeezy → tu producto → "Share" → link de checkout
  PAYMENT_LINK: 'https://TU-TIENDA.lemonsqueezy.com/checkout/buy/XXXX',

  // Estadísticas (opcional, APAGADO por defecto). Con un DOMAIN se carga un contador sin cookies (p. ej. Plausible). Hay que actualizar la política de privacidad.
  ANALYTICS: { DOMAIN: '', SRC: 'https://plausible.io/js/script.js' },

  // (Obsoleto: la prueba de 24h fue reemplazada por el cupo diario de cuenta registrada)
  TRIAL_HOURS: 24,

  // Cupos diarios de APERTURAS de ejercicios distintos (se resetean a medianoche).
  // Reabrir uno ya abierto hoy no gasta cupo.
  ALL_FREE: false,              // false = reguläre Limits (5 ohne Konto, 15 mit Konto, unbegrenzt mit Code/Premium)
  DAILY_FREE_LIMIT: 5,          // sin cuenta
  DAILY_REGISTERED_LIMIT: 15,   // con cuenta gratis
  // Premium: ilimitado

  // (Obsoleto desde la cuota diaria; se mantiene por compatibilidad)
  FREE_TEST_IDS: ['freizeit', 'medien', 'bildung'],

  // Precio mostrado en la pantalla de pago (solo texto)
  PRICE_LABEL: 'ab 7,90 € · All-Access 16,90 €/Monat',
};

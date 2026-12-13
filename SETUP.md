# Guía de configuración — Login y pago

Mientras `DEMO_MODE: true` en `js/config.js`, todo funciona en el navegador sin cuentas.
Para pasar a producción seguí estos 4 pasos (≈ 40 minutos la primera vez).

---

## 1. Supabase (login + base de datos) — gratis

1. Creá un proyecto en https://supabase.com (plan Free alcanza de sobra).
2. **Authentication → Providers**: activá *Email* (magic link ya viene activo) y *Google*
   (necesitás un Client ID/Secret de Google Cloud Console; Supabase te da la URL de redirección exacta).
3. **Authentication → URL Configuration**: agregá tu dominio en *Site URL* y en *Redirect URLs*
   (ej. `https://tudominio.com/cuenta.html`).
4. **SQL Editor → New query**: pegá y ejecutá esto (crea la tabla de perfiles, la protege y la llena sola al registrarse):

```sql
-- Tabla de perfiles: un registro por usuario
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  is_premium boolean not null default false,
  premium_until timestamptz,
  created_at timestamptz not null default now()
);

-- Seguridad: cada usuario solo puede LEER su propio perfil. Nadie puede escribirlo desde el navegador.
alter table public.profiles enable row level security;

create policy "leer mi perfil"
  on public.profiles for select
  using (auth.uid() = id);

-- Crear el perfil automáticamente cuando alguien se registra
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

5. **Project Settings → API**: copiá *Project URL* y *anon public key* en `js/config.js`
   y poné `DEMO_MODE: false`.

> Por qué está bien que la `anon key` sea pública: con las políticas de arriba, esa clave solo
> permite a cada usuario leer **su propio** perfil. `is_premium` únicamente lo puede cambiar el
> webhook del paso 3 con la `service_role key`, que **nunca** va al navegador.

---

## 2. Lemon Squeezy (pagos) — Merchant of Record

Elegido porque cobra el IVA europeo por vos (clientes hispanos en Europa) y paga a Argentina vía PayPal.
Stripe directo no acepta comercios radicados en Argentina.

1. Creá tu tienda en https://lemonsqueezy.com y activala (te piden datos fiscales y PayPal para cobros).
2. **Products → New product**: suscripción mensual (ej. USD 9). Guardá el *Variant ID*.
3. **Share → Checkout link**: pegalo en `PAYMENT_LINK` de `js/config.js`.
4. En la configuración del checkout activá **"Collect customer email"** y usá el mismo email que el
   usuario usó para registrarse — así el webhook sabe a quién activar.

---

## 3. Webhook: activar Premium automáticamente cuando alguien paga

Cuando Lemon Squeezy confirma un pago, avisa a una **Supabase Edge Function**, que marca `is_premium = true`.

1. Instalá la CLI: `npm i -g supabase` y logueate: `supabase login`.
2. Creá la función: `supabase functions new lemonsqueezy-webhook` y pegá en `index.ts`:

```ts
import { createClient } from "npm:@supabase/supabase-js@2";
import { createHmac } from "node:crypto";

Deno.serve(async (req) => {
  const secret = Deno.env.get("LEMON_WEBHOOK_SECRET")!;
  const raw = await req.text();

  // 1) Verificar firma (evita que cualquiera active Premium a mano)
  const sig = req.headers.get("x-signature") ?? "";
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  if (sig !== expected) return new Response("bad signature", { status: 401 });

  const body = JSON.parse(raw);
  const event = body.meta?.event_name;
  const email = body.data?.attributes?.user_email?.toLowerCase();
  if (!email) return new Response("no email", { status: 400 });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!   // clave de servidor, nunca en el navegador
  );

  // 2) Activar o desactivar según el evento
  const activate = ["subscription_created", "subscription_resumed", "subscription_payment_success", "order_created"];
  const deactivate = ["subscription_expired", "subscription_cancelled"];
  let is_premium: boolean | null = null;
  if (activate.includes(event)) is_premium = true;
  if (deactivate.includes(event)) is_premium = false;
  if (is_premium === null) return new Response("ignored", { status: 200 });

  const { error } = await supabase.from("profiles")
    .update({ is_premium, premium_until: body.data?.attributes?.renews_at ?? null })
    .eq("email", email);

  return new Response(error ? error.message : "ok", { status: error ? 500 : 200 });
});
```

3. Cargá los secretos y publicá:
```bash
supabase secrets set LEMON_WEBHOOK_SECRET=un-secreto-largo-que-inventes
supabase functions deploy lemonsqueezy-webhook --no-verify-jwt
```
4. En Lemon Squeezy → **Settings → Webhooks → +**: URL = la que te dio el deploy,
   *Signing secret* = el mismo `LEMON_WEBHOOK_SECRET`, y marcá los eventos
   `subscription_created`, `subscription_payment_success`, `subscription_expired`, `subscription_cancelled`.

---

## 4. Publicar

Netlify, Vercel o Cloudflare Pages (todos gratis): arrastrá la carpeta o conectá el repo.
Después agregá el dominio final en las *Redirect URLs* de Supabase (paso 1.3).

---

## Qué protege y qué no (honesto)

- ✅ Quién es el usuario, cuándo se registró y si pagó: protegido por Supabase (RLS + webhook firmado).
- ⚠️ Los textos de los 30 tests viven en `js/data/exercises.js`, que es público. Alguien con conocimientos
  técnicos podría leerlos sin pagar. Para validar el negocio alcanza; cuando haya ingresos, el siguiente
  paso es mover los tests a una tabla de Supabase con RLS (solo lectura para `is_premium = true`)
  — es un cambio de ~1 hora en `ctest-engine.js`.

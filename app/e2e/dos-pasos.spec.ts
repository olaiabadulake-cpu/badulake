// Verificación en dos pasos (Tarea 8.5, D-065), como lo pidieron Ruth del Campo y Laura Lacarra.
// Una cuenta inventada la activa en «Mi cuenta», vuelve a entrar y comprueba que sin el código de la
// app del móvil no se entra ni en la web ni en la base de datos (aunque alguien se salte la web).
// Solo contra la COPIA DE PRUEBAS. El código de 6 cifras lo calcula la prueba, como lo haría la app.
import { createHmac } from "node:crypto";
import { test, expect, type Page } from "@playwright/test";
import { t, correo, contrasena, cliente, cuentaDeRelleno, entrarApi } from "./ayuda";

const email = correo("dospasos");
let clave = "";

// El código que enseñaría Google Authenticator (RFC 6238: 6 cifras, cada 30 segundos).
function codigo(secreto: string, desfase = 0): string {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const c of secreto.replace(/=+$/, "").toUpperCase()) bits += abc.indexOf(c).toString(2).padStart(5, "0");
  const bytes = Buffer.from((bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
  const paso = Buffer.alloc(8);
  paso.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + desfase));
  const h = createHmac("sha1", bytes).update(paso).digest();
  const n = (h.readUInt32BE(h[h.length - 1] & 0xf) & 0x7fffffff) % 1_000_000;
  return String(n).padStart(6, "0");
}

async function entrar(page: Page) {
  await page.goto("/es/entrar");
  await page.getByLabel(t("Account.email")).fill(email);
  await page.getByLabel(t("Account.password"), { exact: true }).fill(contrasena);
  await page.getByRole("button", { name: t("Account.signInSubmit") }).click();
}

test.beforeAll(async () => {
  const { error } = await cliente().rpc("pruebas_auto_limpiar");
  if (error) throw new Error(`Esto no parece la copia de pruebas (${error.message}). No se prueba nada.`);
  await cuentaDeRelleno("dospasos");
});

test.afterAll(async () => {
  // Pase lo que pase, la cuenta se borra (con el código si aún lo tiene activado).
  const sb = await entrarApi(email, contrasena);
  if (!sb) return;
  const { data } = await sb.auth.mfa.listFactors();
  const f = data?.totp?.[0];
  if (f && clave) await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code: codigo(clave) });
  await sb.rpc("borrar_mi_cuenta");
});

test("verificación en dos pasos: sin el código no se entra, ni en la web ni en la base de datos", async ({ page }) => {
  // 1. Activarla en «Mi cuenta».
  await entrar(page);
  await expect(page).toHaveURL(/\/es\/badulakes$/);
  await page.goto("/es/cuenta");
  await page.getByRole("button", { name: t("Account.twoStepStart") }).click();
  await expect(page.getByRole("img", { name: t("Account.twoStepQrAlt") })).toBeVisible();
  clave = (await page.locator("section[aria-labelledby=ts-title] code").innerText()).trim();
  expect(clave).toMatch(/^[A-Z2-7]{16,}$/);

  // Un código equivocado no vale.
  await page.getByLabel(t("Account.code")).fill("000000");
  await page.getByRole("button", { name: t("Account.twoStepConfirm") }).click();
  await expect(page.getByText(t("Account.codeWrong"))).toBeVisible();
  await page.getByLabel(t("Account.code")).fill(codigo(clave));
  await page.getByRole("button", { name: t("Account.twoStepConfirm") }).click();
  await expect(page.getByText(t("Account.twoStepOn"))).toBeVisible();

  // 2. Salir y volver a entrar: ahora pide el código y, sin él, no deja pasar a ninguna página.
  await page.getByRole("button", { name: t("Account.signOut") }).first().click();
  await entrar(page);
  await expect(page).toHaveURL(/\/es\/entrar\/codigo$/);
  await expect(page.getByLabel(t("Account.code"))).toBeVisible();
  for (const ruta of ["/es/cuenta", "/es/badulakes/nuevo"]) {
    await page.goto(ruta);
    await expect(page.getByLabel(t("Account.code"))).toBeVisible();
    await expect(page).toHaveURL(/\/es\/entrar\/codigo$/);
  }

  // 3. Saltándose la web, con la contraseña sola, la base de datos no enseña ni deja hacer nada.
  const soloContrasena = await entrarApi(email, contrasena);
  expect(soloContrasena).not.toBeNull();
  const perfil = await soloContrasena!.from("perfiles").select("id");
  expect(perfil.error?.code).toBe("42501");
  const borrar = await soloContrasena!.rpc("borrar_mi_cuenta");
  expect(borrar.error?.code).toBe("42501");
  // Con el código, sí.
  const { data: f } = await soloContrasena!.auth.mfa.listFactors();
  await soloContrasena!.auth.mfa.challengeAndVerify({ factorId: f!.totp[0].id, code: codigo(clave) });
  expect((await soloContrasena!.from("perfiles").select("id")).error).toBeNull();

  // 4. En la web (al confirmar el código en otro sitio, el servidor cierra las sesiones a medias, así
  // que se vuelve a entrar): código equivocado, y luego el bueno.
  await entrar(page);
  await expect(page).toHaveURL(/\/es\/entrar\/codigo$/);
  await page.getByLabel(t("Account.code")).fill("123456" === codigo(clave) ? "654321" : "123456");
  await page.getByRole("button", { name: t("Account.twoStepConfirm") }).click();
  await expect(page.getByText(t("Account.codeWrong"))).toBeVisible();
  await page.getByLabel(t("Account.code")).fill(codigo(clave));
  await page.getByRole("button", { name: t("Account.twoStepConfirm") }).click();
  await expect(page).toHaveURL(/\/es\/badulakes$/);

  // 5. Quitarla: vuelve a pedir solo la contraseña.
  await page.goto("/es/cuenta");
  await page.getByRole("button", { name: t("Account.twoStepRemove") }).click();
  await expect(page.getByText(t("Account.twoStepRemoved"))).toBeVisible();
  clave = "";
  await page.getByRole("button", { name: t("Account.signOut") }).first().click();
  await entrar(page);
  await expect(page).toHaveURL(/\/es\/badulakes$/);
});

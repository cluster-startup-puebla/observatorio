import { expect, test } from "@playwright/test";

test.beforeEach(async ({ request }) => {
  const response = await request.post("/test/reset");
  expect(response.ok()).toBeTruthy();
});

test("el organismo abre su analítica sin datos", async ({ page }) => {
  await page.goto("/crear-cuenta?cuenta=organismo");
  await page.getByLabel("Correo").fill("analitica@camara.mx");
  await page.getByLabel("Contraseña", { exact: true }).fill("secreto-largo");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await page.getByLabel("Nombre del organismo").fill("CANACINTRA");
  await page.getByLabel("Color").fill("#1B3A5C");
  await page.getByLabel("Logo").setInputFiles("e2e/fixtures/logo.png");
  await page.getByRole("checkbox", { name: /términos y condiciones/ }).check();
  await page.getByRole("button", { name: "Terminar perfil" }).click();
  await expect(page).toHaveURL(/\/canacintra$/);

  await page.goto("/canacintra/analitica");
  await expect(page.getByRole("heading", { name: "Analítica" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Participación" })).toBeVisible();
  await expect(page.getByText("Se muestra cuando al menos cinco empresas")).toBeVisible();
  await expect(page.getByRole("link", { name: "Analítica" })).toBeVisible();
});

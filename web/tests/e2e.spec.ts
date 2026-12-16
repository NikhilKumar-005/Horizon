import { expect, test } from "@playwright/test";

test("register -> onboarding -> MBTI -> discover -> top 3 -> locked after second discovery", async ({
  page,
}) => {
  // 1. Landing page
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("without photos, swipes");
  await page.getByRole("link", { name: "Get started" }).click();

  // 2. Register with allowed university email + demo verification code 123456
  await expect(page).toHaveURL(/\/auth/);
  await expect(page.getByText("Demo mode:")).toBeVisible();
  await page.getByLabel("University email").fill("elena.e2e@demo-university.edu");
  await page.getByLabel("Preferred name (for new accounts)").fill("Elena E2E");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByLabel("Demo verification code")).toBeVisible();
  await page.getByLabel("Demo verification code").fill("123456");
  await page.getByRole("button", { name: "Verify & continue" }).click();

  // 3. Conversational onboarding: identity + modes + 16-item MBTI + optional interests
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByLabel("Display name").fill("Elena E2E");
  await page.getByLabel("Campus", { exact: true }).selectOption("North Campus");
  await page.getByLabel("Department / study area").fill("Computer Science");
  await page.getByRole("button", { name: "Continue" }).click();

  // Matching modes (ensure Thoughtful friendships + Project collaborators are both checked)
  const friendshipBox = page.getByRole("checkbox", { name: /Thoughtful friendships/i });
  if (!(await friendshipBox.isChecked())) {
    await friendshipBox.check();
  }
  await page.getByRole("checkbox", { name: /Project collaborators/i }).check();
  await page.getByRole("button", { name: "Continue" }).click();

  // 16 MBTI-style prompts one at a time, disclaimer visible
  await expect(page.getByText(/not an official Myers-Briggs Type Indicator instrument/i)).toBeVisible();
  for (let i = 1; i <= 16; i++) {
    await expect(page.getByText(`Prompt ${i} of 16`)).toBeVisible();
    await page.getByRole("button", { name: "4", exact: true }).click();
    await page.getByRole("button", { name: "Continue" }).click();
  }

  // Bio headline (skip) -> Interests (select Machine Learning) -> Pause & go to Discover
  await expect(page.getByRole("button", { name: "Prefer not to say" })).toBeVisible();
  await page.getByRole("button", { name: "Prefer not to say" }).click();

  await page.getByRole("button", { name: "Machine Learning" }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("link", { name: /Pause & go to Discover/i }).click();

  // 4. First discovery -> returns top <= 3 cards, no scores, 1 of 2 used
  await expect(page).toHaveURL(/\/discover/);
  await expect(page.getByText("0 of 2 discoveries used").first()).toBeVisible();

  await page.getByText("Project collaborator", { exact: true }).click();
  await page.getByRole("button", { name: /Find my top matches/i }).click();
  await page.getByRole("button", { name: /Confirm & reveal matches/i }).click();

  const cards = page.locator("article[aria-label^='Match card for']");
  await expect(cards.first()).toBeVisible();
  const cardCount = await cards.count();
  expect(cardCount).toBeGreaterThanOrEqual(1);
  expect(cardCount).toBeLessThanOrEqual(3);

  const cardsText = await page.locator("main").innerText();
  expect(cardsText).not.toMatch(/\d+%/);
  expect(cardsText).not.toContain("Rank #");
  await expect(page.getByText("1 of 2 discoveries used").first()).toBeVisible();

  // Reopening /discover keeps the saved results and quota
  await page.reload();
  await expect(page.getByText("1 of 2 discoveries used").first()).toBeVisible();
  await expect(cards.first()).toBeVisible();

  // 5. Second discovery -> locked after 2nd use with 1-year unlock date
  await page.getByText("Friend", { exact: true }).click();
  await page.getByRole("button", { name: /Find my top matches/i }).click();
  await page.getByRole("button", { name: /Confirm & reveal matches/i }).click();

  await expect(page.getByText(/2 of 2 discoveries used — discovery paused/i)).toBeVisible();
  await expect(page.getByText(/Your next discovery opens on/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /Find my top matches/i })).toHaveCount(0);
});

import type { Page } from "@playwright/test";

/**
 * Holds back the module requests matching a pattern until the returned function is called
 * ("module request held back", plan §1.8).
 *
 * @param page - Page of the test, before navigation.
 * @param pattern - URL glob of the held requests.
 * @returns Function that lets the held requests continue.
 */
export async function holdModules(page: Page, pattern: string): Promise<() => void> {
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(pattern, async (route) => {
    await released;
    await route.continue();
  });
  return release;
}

/**
 * Waits until React owns the nodes under the given selectors (a fiber key is attached).
 *
 * @param page - Page whose entry module was released.
 * @param selectors - Selectors of the nodes to wait for.
 * @returns Promise that resolves once every node is hydrated.
 */
export async function waitForHydration(page: Page, selectors: readonly string[]): Promise<void> {
  await page.waitForFunction((targets) => {
    return targets.every((selector) => {
      const node = document.querySelector(selector);
      return node !== null && Object.keys(node).some((key) => key.startsWith("__reactFiber$"));
    });
  }, selectors);
}

export const darkModeSwitch = page => page.getByRole('switch',{name:'Dark mode',exact:true});
export const followSystem = page => page.getByRole('button',{name:'Follow system theme',exact:true});

export async function chooseTheme(page, theme) {
  const system = followSystem(page);
  const toggle = darkModeSwitch(page);
  await toggle.waitFor();
  const followsSystem = await system.getAttribute('aria-pressed') === 'true';
  if (theme === 'system') {
    if (!followsSystem) await system.click();
  } else if (await toggle.isChecked() !== (theme === 'dark')) {
    await toggle.click();
  } else if (followsSystem) {
    await system.click();
  }
  if (theme !== 'system') await page.waitForFunction(mode => document.documentElement.dataset.theme === mode, theme);
}

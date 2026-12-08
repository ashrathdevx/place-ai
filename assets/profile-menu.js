export function attachProfileMenu(host) {
  let active = true, cleanup;
  import('/vendor/profile-dropdown.js')
    .then(({ mountProfileDropdown }) => { if (active) cleanup = mountProfileDropdown(host); })
    .catch(error => console.error('Could not load profile options', error));
  return () => { active = false; cleanup?.(); };
}

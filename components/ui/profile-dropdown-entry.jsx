import { createRoot } from 'react-dom/client';
import { ProfileDropdown } from './profile-dropdown.tsx';
export function mountProfileDropdown(host) {
  const root = createRoot(host);
  root.render(<ProfileDropdown />);
  return () => root.unmount();
}

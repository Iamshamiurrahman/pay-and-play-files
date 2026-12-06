import { AccountPage } from './ScenePage';

/** My orders inside the account layout (sidebar + real orders). Kept for routes that still import it. */
export function MyOrders() {
  return <AccountPage kind="orders" />;
}

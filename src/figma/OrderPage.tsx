import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { getMyOrders } from '@/lib/my-orders.functions';
import { trackOrder } from '@/lib/orders.functions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ScenePage from './ScenePage';
import { useStore } from './store';
import type { OrderView } from './order-display';

export function OrderPage({ id }: { id?: string }) {
  const store = useStore();
  const orderId = id ?? store.lastOrder?.fullIds[0];
  const fetchMine = useServerFn(getMyOrders), track = useServerFn(trackOrder);
  const [order, setOrder] = useState<OrderView | null>(null);
  const [loading, setLoading] = useState(true), [error, setError] = useState(''), [email, setEmail] = useState('');
  async function lookup(address: string) {
    if (!orderId) return;
    setLoading(true); setError('');
    try {
      const result = await track({ data: { id: orderId, email: address } });
      if (!result.found) { setError('No order matches this order number and email.'); setOrder(null); }
      else setOrder({ ...result.order, amount: Number(result.order.amount), downloadUrl: result.downloadUrl, accountDetails: result.accountDetails });
    } catch { setError('Could not load this order. Please try again.'); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    let alive = true;
    if (!store.ready) return;
    setOrder(null); setError(''); setLoading(true);
    if (!orderId || !/^[0-9a-f-]{36}$/i.test(orderId)) { setLoading(false); return; }
    void (async () => {
      try {
        const { data, error: authError } = await supabase.auth.getUser();
        if (authError && data.user) throw authError;
        if (data.user) {
          const result = await fetchMine();
          if (!alive) return;
          const found = result.orders.find(row => row.id === orderId);
          if (found) { setOrder(found); return; }
        }
        const saved = store.orders.find(row => row.fullIds.includes(orderId));
        if (saved?.customer.email) {
          const result = await track({ data: { id: orderId, email: saved.customer.email } });
          if (alive && result.found) setOrder({ ...result.order, amount: Number(result.order.amount), downloadUrl: result.downloadUrl, accountDetails: result.accountDetails });
        }
      } catch { if (alive) setError('Could not load this order. Please try again.'); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [store.ready, orderId, fetchMine, track]);
  if (order) return <ScenePage frame={id ? '19:1477' : '5:1140'} order={order} />;
  return <main className="mx-auto min-h-screen max-w-xl px-5 py-16">
    <h1 className="text-3xl font-medium">{loading ? 'Loading your order…' : 'Find your order'}</h1>
    {!loading && <>
      {orderId && /^[0-9a-f-]{36}$/i.test(orderId) ? <form className="mt-8 space-y-4" onSubmit={event => { event.preventDefault(); void lookup(email); }}>
        <Label htmlFor="order-email">Email used at checkout</Label><Input id="order-email" type="email" required value={email} onChange={event => setEmail(event.target.value)} />
        <Button type="submit">View order</Button>
      </form> : <p className="mt-4 text-muted-foreground">Open My orders to find your purchase and payment status.</p>}
      {error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
      <Button asChild variant="outline" className="mt-6"><Link to="/account/orders">My orders</Link></Button>
    </>}
  </main>;
}
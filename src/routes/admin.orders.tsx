import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/orders")({
  component: OrdersAdmin,
});

function OrdersAdmin() {
  const [orders, setOrders] = useState<any[]>([]);

  const load = async () => {
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*), profiles!orders_user_id_fkey(display_name)")
      .order("created_at", { ascending: false });
    setOrders(data ?? []);
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Atualizado");
    load();
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-black mb-2">Pedidos</h1>
      <p className="text-muted-foreground mb-6">Acompanhe vendas e libere downloads</p>
      <Card className="bg-card/50">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Itens</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-12">Nenhum pedido ainda</TableCell></TableRow>
            )}
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="text-xs">{new Date(o.created_at).toLocaleString()}</TableCell>
                <TableCell>{o.profiles?.display_name ?? o.user_id.slice(0, 8)}</TableCell>
                <TableCell>{o.order_items?.length ?? 0}</TableCell>
                <TableCell className="font-bold">${Number(o.total).toFixed(2)}</TableCell>
                <TableCell>
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o.id, e.target.value)}
                    className="bg-background border border-input rounded px-2 py-1 text-xs"
                  >
                    <option value="pending">Pendente</option>
                    <option value="paid">Pago</option>
                    <option value="refunded">Reembolsado</option>
                    <option value="cancelled">Cancelado</option>
                  </select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

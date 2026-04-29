import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Loader2, FileText, Download, ShoppingBag, CheckCircle2, Clock } from "lucide-react";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "Meus pedidos — MJM Music" },
      { name: "description", content: "Acesse seus multitracks comprados e baixe o PDF de entrega." },
    ],
  }),
  component: () => (
    <AuthProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <OrdersPage />
        <Footer />
        <Toaster />
      </div>
    </AuthProvider>
  ),
});

type Order = {
  id: string;
  status: string;
  total: number;
  created_at: string;
  payment_method: string | null;
};

type Item = {
  id: string;
  order_id: string;
  product_id: string;
  title: string;
  price: number;
  product?: {
    cover_url: string | null;
    artist: string;
    delivery_pdf_path: string | null;
    drive_url: string | null;
  } | null;
};

function OrdersPage() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoadingData(true);
      const { data: o } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      setOrders((o ?? []) as Order[]);

      if (o && o.length) {
        const ids = o.map((x: any) => x.id);
        const { data: it } = await supabase
          .from("order_items")
          .select("*, product:products(cover_url, artist, delivery_pdf_path, drive_url)")
          .in("order_id", ids);
        setItems((it ?? []) as Item[]);
      }
      setLoadingData(false);
    })();
  }, [user]);

  async function downloadPdf(item: Item) {
    if (!item.product?.delivery_pdf_path) {
      return toast.error("PDF não disponível ainda. Entre em contato com o suporte.");
    }
    setBusy(item.id);
    try {
      const { data, error } = await supabase.storage
        .from("deliverables")
        .createSignedUrl(item.product.delivery_pdf_path, 60 * 10); // 10 min
      if (error || !data) throw error ?? new Error("Falha");
      window.open(data.signedUrl, "_blank");
    } catch (e: any) {
      toast.error(e.message ?? "Erro ao gerar download");
    } finally {
      setBusy(null);
    }
  }

  if (loading || loadingData) {
    return (
      <main className="mx-auto max-w-5xl px-4 md:px-6 py-16 flex justify-center">
        <Loader2 className="animate-spin text-primary" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-gold mb-4" />
        <h1 className="text-2xl font-black mb-2">Faça login para ver seus pedidos</h1>
        <p className="text-muted-foreground mb-6">Acompanhe suas compras e baixe seus PDFs de entrega.</p>
        <Button asChild>
          <Link to="/auth">Entrar</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 md:px-6 py-12 md:py-16">
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight">Meus pedidos</h1>
        <p className="text-muted-foreground mt-2">
          Cada compra paga libera o PDF de entrega com o link do Google Drive dos arquivos.
        </p>
      </div>

      {orders.length === 0 ? (
        <Card className="p-12 text-center bg-card/40 border-border/40">
          <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground mb-3 opacity-60" />
          <p className="text-muted-foreground mb-4">Você ainda não fez nenhuma compra.</p>
          <Button asChild>
            <Link to="/store">Explorar a loja</Link>
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const orderItems = items.filter((i) => i.order_id === o.id);
            const isPaid = o.status === "paid";
            return (
              <Card key={o.id} className="bg-card/40 border-border/40 overflow-hidden">
                <div className="p-4 md:p-5 border-b border-border/40 flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-muted-foreground">
                      Pedido #{o.id.slice(0, 8).toUpperCase()}
                    </div>
                    <div className="text-sm mt-0.5">
                      {new Date(o.created_at).toLocaleString()} · ${Number(o.total).toFixed(2)}
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
                      isPaid
                        ? "border-green-500/30 bg-green-500/10 text-green-400"
                        : "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
                    }`}
                  >
                    {isPaid ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                    {isPaid ? "Pago" : o.status}
                  </span>
                </div>

                <div className="divide-y divide-border/30">
                  {orderItems.map((it) => (
                    <div key={it.id} className="p-4 md:p-5 flex items-center gap-4">
                      {it.product?.cover_url ? (
                        <img src={it.product.cover_url} alt={it.title} className="h-14 w-14 rounded object-cover" />
                      ) : (
                        <div className="h-14 w-14 rounded bg-muted flex items-center justify-center">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{it.title}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {it.product?.artist} · ${Number(it.price).toFixed(2)}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        disabled={!isPaid || busy === it.id}
                        onClick={() => downloadPdf(it)}
                        className="gap-2"
                      >
                        {busy === it.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                        Baixar PDF
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}

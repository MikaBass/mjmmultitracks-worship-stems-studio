import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Music2, ShoppingBag, Users, Vote, TrendingUp, DollarSign } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    users: 0,
    votes: 0,
    revenue: 0,
    pendingSongs: 0,
  });

  useEffect(() => {
    (async () => {
      const [p, o, u, v, ps, rev] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("*", { count: "exact", head: true }),
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("vote_songs").select("*", { count: "exact", head: true }),
        supabase.from("vote_songs").select("*", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("orders").select("total").eq("status", "paid"),
      ]);
      const revenue = (rev.data ?? []).reduce((s, r: any) => s + Number(r.total ?? 0), 0);
      setStats({
        products: p.count ?? 0,
        orders: o.count ?? 0,
        users: u.count ?? 0,
        votes: v.count ?? 0,
        pendingSongs: ps.count ?? 0,
        revenue,
      });
    })();
  }, []);

  const cards = [
    { label: "Produtos", value: stats.products, icon: Music2, color: "text-primary" },
    { label: "Pedidos", value: stats.orders, icon: ShoppingBag, color: "text-blue-400" },
    { label: "Receita", value: `$${stats.revenue.toFixed(2)}`, icon: DollarSign, color: "text-green-400" },
    { label: "Usuários", value: stats.users, icon: Users, color: "text-purple-400" },
    { label: "Sugestões de música", value: stats.votes, icon: Vote, color: "text-orange-400" },
    { label: "Pendentes", value: stats.pendingSongs, icon: TrendingUp, color: "text-yellow-400" },
  ];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-black mb-2">Dashboard</h1>
      <p className="text-muted-foreground mb-8">Visão geral do MJM Music</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-6 bg-card/50 border-border/40">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{c.label}</p>
                <p className="text-3xl font-black mt-2">{c.value}</p>
              </div>
              <c.icon className={`h-8 w-8 ${c.color}`} />
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-8 p-6 bg-card/50 border-border/40">
        <h2 className="font-bold text-lg mb-2">Bem-vindo ao painel</h2>
        <p className="text-sm text-muted-foreground">
          Use o menu lateral para gerenciar produtos, pedidos, usuários, votação e o conteúdo do site.
        </p>
      </Card>
    </div>
  );
}

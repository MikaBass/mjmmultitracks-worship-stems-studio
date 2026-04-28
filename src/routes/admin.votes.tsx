import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X, Music2, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/votes")({
  component: VotesAdmin,
});

function VotesAdmin() {
  const [songs, setSongs] = useState<any[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "produced">("pending");

  const load = async () => {
    let q = supabase.from("vote_songs").select("*").order("vote_count", { ascending: false });
    if (filter !== "all") q = q.eq("status", filter);
    const { data } = await q;
    setSongs(data ?? []);
  };
  useEffect(() => { load(); }, [filter]);

  const setStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("vote_songs").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Atualizado");
    load();
  };

  const del = async (id: string) => {
    if (!confirm("Excluir esta sugestão?")) return;
    await supabase.from("vote_songs").delete().eq("id", id);
    load();
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-black mb-2">Votação</h1>
      <p className="text-muted-foreground mb-6">Aprove sugestões e marque como produzidas</p>

      <div className="flex gap-2 mb-4">
        {(["pending", "approved", "produced", "all"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
            {f === "pending" ? "Pendentes" : f === "approved" ? "Aprovadas" : f === "produced" ? "Produzidas" : "Todas"}
          </Button>
        ))}
      </div>

      <div className="grid gap-3">
        {songs.length === 0 && (
          <Card className="p-12 text-center text-muted-foreground bg-card/40">
            <Music2 className="h-10 w-10 mx-auto mb-3 opacity-50" />
            Nenhuma sugestão nesta categoria
          </Card>
        )}
        {songs.map((s) => (
          <Card key={s.id} className="p-4 bg-card/50 flex items-center gap-4">
            <div className="text-center w-14">
              <div className="text-2xl font-black text-primary">{s.vote_count}</div>
              <div className="text-[10px] text-muted-foreground uppercase">votos</div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold truncate">{s.title}</h3>
              <p className="text-sm text-muted-foreground truncate">{s.artist}</p>
              {s.notes && <p className="text-xs text-muted-foreground mt-1 truncate">{s.notes}</p>}
            </div>
            <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
              s.status === "produced" ? "bg-green-500/20 text-green-400" :
              s.status === "approved" ? "bg-primary/20 text-primary" :
              "bg-yellow-500/20 text-yellow-400"
            }`}>{s.status}</span>
            {s.status === "pending" && (
              <Button size="sm" onClick={() => setStatus(s.id, "approved")}>
                <Check className="h-3 w-3" /> Aprovar
              </Button>
            )}
            {s.status === "approved" && (
              <Button size="sm" variant="outline" onClick={() => setStatus(s.id, "produced")}>
                <Music2 className="h-3 w-3" /> Marcar produzida
              </Button>
            )}
            <Button size="icon" variant="ghost" onClick={() => del(s.id)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

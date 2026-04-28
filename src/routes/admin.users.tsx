import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Shield, ShieldOff } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({
  component: UsersAdmin,
});

function UsersAdmin() {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);

  const load = async () => {
    const { data: profiles } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    const { data: roles } = await supabase.from("user_roles").select("*");
    const merged = (profiles ?? []).map((p) => ({
      ...p,
      isAdmin: roles?.some((r) => r.user_id === p.id && r.role === "admin"),
    }));
    setUsers(merged);
  };
  useEffect(() => { load(); }, []);

  const toggleAdmin = async (uid: string, makeAdmin: boolean) => {
    if (uid === user?.id && !makeAdmin) {
      return toast.error("Você não pode remover seu próprio acesso");
    }
    if (makeAdmin) {
      const { error } = await supabase.from("user_roles").insert({ user_id: uid, role: "admin" });
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase.from("user_roles").delete().eq("user_id", uid).eq("role", "admin");
      if (error) return toast.error(error.message);
    }
    toast.success("Atualizado");
    load();
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-black mb-2">Usuários</h1>
      <p className="text-muted-foreground mb-6">Gerencie clientes e administradores</p>
      <Card className="bg-card/50">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Cadastro</TableHead>
              <TableHead>Função</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.display_name ?? "—"}</TableCell>
                <TableCell className="text-xs">{new Date(u.created_at).toLocaleDateString()}</TableCell>
                <TableCell>
                  {u.isAdmin ? (
                    <span className="text-xs px-2 py-0.5 bg-primary/20 text-primary rounded">ADMIN</span>
                  ) : (
                    <span className="text-xs text-muted-foreground">Cliente</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="outline" onClick={() => toggleAdmin(u.id, !u.isAdmin)}>
                    {u.isAdmin ? <><ShieldOff className="h-3 w-3" /> Remover admin</> : <><Shield className="h-3 w-3" /> Tornar admin</>}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/content")({
  component: ContentAdmin,
});

function ContentAdmin() {
  const [items, setItems] = useState<any[]>([]);
  const [edit, setEdit] = useState<any>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const { data } = await supabase.from("site_content").select("*").order("key");
    setItems(data ?? []);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!edit?.key) return toast.error("Key obrigatória (ex: hero, banner_promo)");
    const payload = { ...edit, updated_at: new Date().toISOString() };
    delete payload.id;
    const { error } = edit.id
      ? await supabase.from("site_content").update(payload).eq("id", edit.id)
      : await supabase.from("site_content").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Salvo");
    setEdit(null);
    load();
  };

  const del = async (id: string) => {
    if (!confirm("Excluir?")) return;
    await supabase.from("site_content").delete().eq("id", id);
    load();
  };

  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const path = `${crypto.randomUUID()}.${f.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("covers").upload(path, f);
    if (error) return toast.error(error.message);
    const { data } = supabase.storage.from("covers").getPublicUrl(path);
    setEdit({ ...edit, image_url: data.publicUrl });
    toast.success("Imagem enviada");
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-black">Conteúdo do site</h1>
          <p className="text-muted-foreground">Banners, hero, blocos promocionais</p>
        </div>
        <Button onClick={() => setEdit({ key: "", title: "", subtitle: "", body: "", image_url: "", link_url: "", active: true })}>
          <Plus className="h-4 w-4" /> Novo bloco
        </Button>
      </div>

      {edit && (
        <Card className="p-6 bg-card/50 mb-6 space-y-3">
          <h2 className="font-bold">{edit.id ? "Editar" : "Novo"} bloco</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Key (identificador)</Label>
              <Input placeholder="hero, banner_promo, mjm_plus" value={edit.key ?? ""} onChange={(e) => setEdit({ ...edit, key: e.target.value })} />
            </div>
            <div>
              <Label>Link URL</Label>
              <Input value={edit.link_url ?? ""} onChange={(e) => setEdit({ ...edit, link_url: e.target.value })} />
            </div>
            <div className="col-span-2">
              <Label>Título</Label>
              <Input value={edit.title ?? ""} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
            </div>
            <div className="col-span-2">
              <Label>Subtítulo</Label>
              <Input value={edit.subtitle ?? ""} onChange={(e) => setEdit({ ...edit, subtitle: e.target.value })} />
            </div>
            <div className="col-span-2">
              <Label>Corpo</Label>
              <Textarea rows={3} value={edit.body ?? ""} onChange={(e) => setEdit({ ...edit, body: e.target.value })} />
            </div>
            <div className="col-span-2">
              <Label>Imagem</Label>
              <input ref={fileRef} type="file" accept="image/*" onChange={uploadImage} className="hidden" />
              <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4" /> Enviar imagem
              </Button>
              {edit.image_url && <img src={edit.image_url} alt="" className="mt-2 h-24 rounded object-cover" />}
            </div>
            <label className="col-span-2 flex items-center gap-2">
              <input type="checkbox" checked={!!edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />
              <span className="text-sm">Ativo</span>
            </label>
          </div>
          <div className="flex gap-2">
            <Button onClick={save}>Salvar</Button>
            <Button variant="outline" onClick={() => setEdit(null)}>Cancelar</Button>
          </div>
        </Card>
      )}

      <div className="grid gap-3">
        {items.map((c) => (
          <Card key={c.id} className="p-4 bg-card/50 flex items-center gap-4">
            {c.image_url && <img src={c.image_url} alt="" className="h-16 w-16 rounded object-cover" />}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <code className="text-xs px-1.5 py-0.5 bg-muted rounded">{c.key}</code>
                {c.active ? (
                  <span className="text-[10px] px-1.5 py-0.5 bg-green-500/20 text-green-400 rounded">ATIVO</span>
                ) : (
                  <span className="text-[10px] px-1.5 py-0.5 bg-muted rounded">INATIVO</span>
                )}
              </div>
              <p className="font-bold truncate">{c.title}</p>
              <p className="text-sm text-muted-foreground truncate">{c.subtitle}</p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setEdit(c)}>Editar</Button>
            <Button size="icon" variant="ghost" onClick={() => del(c.id)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

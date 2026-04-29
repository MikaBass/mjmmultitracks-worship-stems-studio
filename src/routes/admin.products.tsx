import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Upload, Music, FileText, ExternalLink } from "lucide-react";
import { toast } from "sonner";

type Product = {
  id: string;
  slug: string;
  title: string;
  artist: string;
  description: string | null;
  price: number;
  song_key: string | null;
  bpm: number | null;
  duration: string | null;
  genre: string | null;
  language: string | null;
  cover_url: string | null;
  preview_url: string | null;
  drive_url: string | null;
  delivery_pdf_path: string | null;
  tags: string[];
  status: string;
  featured: boolean;
};

const empty: Partial<Product> = {
  title: "",
  artist: "",
  description: "",
  price: 0,
  song_key: "",
  bpm: 80,
  duration: "",
  genre: "Worship",
  language: "English",
  status: "published",
  featured: false,
  tags: [],
};

export const Route = createFileRoute("/admin/products")({
  component: ProductsAdmin,
});

function ProductsAdmin() {
  const [items, setItems] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Partial<Product>>(empty);
  const [busy, setBusy] = useState(false);
  const coverRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLInputElement>(null);
  const pdfRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    setItems((data as Product[]) ?? []);
  };
  useEffect(() => {
    load();
  }, []);

  const upload = async (file: File, bucket: "covers" | "audio") => {
    const ext = file.name.split(".").pop();
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: false });
    if (error) throw error;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  };

  const save = async () => {
    setBusy(true);
    try {
      const slug =
        edit.slug ||
        (edit.title ?? "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      const payload = { ...edit, slug, tags: edit.tags ?? [] };
      delete (payload as any).id;
      if (edit.id) {
        const { error } = await supabase.from("products").update(payload).eq("id", edit.id);
        if (error) throw error;
        toast.success("Atualizado");
      } else {
        const { error } = await supabase.from("products").insert(payload as any);
        if (error) throw error;
        toast.success("Criado");
      }
      setOpen(false);
      setEdit(empty);
      load();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const del = async (id: string) => {
    if (!confirm("Excluir este produto?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Excluído");
    load();
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, bucket: "covers" | "audio") => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const url = await upload(f, bucket);
      setEdit((p) => ({ ...p, [bucket === "covers" ? "cover_url" : "preview_url"]: url }));
      toast.success("Upload concluído");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== "application/pdf") return toast.error("Envie um arquivo PDF");
    try {
      const path = `${crypto.randomUUID()}.pdf`;
      const { error } = await supabase.storage.from("deliverables").upload(path, f, {
        upsert: false,
        contentType: "application/pdf",
      });
      if (error) throw error;
      setEdit((p) => ({ ...p, delivery_pdf_path: path }));
      toast.success("PDF de entrega enviado");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-black">Produtos</h1>
          <p className="text-muted-foreground">Gerencie multitracks, capas e arquivos</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEdit(empty)}>
              <Plus className="h-4 w-4" /> Novo produto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{edit.id ? "Editar" : "Novo"} produto</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label>Título</Label>
                <Input value={edit.title ?? ""} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
              </div>
              <div>
                <Label>Artista</Label>
                <Input value={edit.artist ?? ""} onChange={(e) => setEdit({ ...edit, artist: e.target.value })} />
              </div>
              <div>
                <Label>Preço (USD)</Label>
                <Input type="number" step="0.01" value={edit.price ?? 0} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Tom</Label>
                <Input value={edit.song_key ?? ""} onChange={(e) => setEdit({ ...edit, song_key: e.target.value })} />
              </div>
              <div>
                <Label>BPM</Label>
                <Input type="number" value={edit.bpm ?? 80} onChange={(e) => setEdit({ ...edit, bpm: Number(e.target.value) })} />
              </div>
              <div>
                <Label>Duração</Label>
                <Input placeholder="5:42" value={edit.duration ?? ""} onChange={(e) => setEdit({ ...edit, duration: e.target.value })} />
              </div>
              <div>
                <Label>Gênero</Label>
                <Input value={edit.genre ?? ""} onChange={(e) => setEdit({ ...edit, genre: e.target.value })} />
              </div>
              <div>
                <Label>Idioma</Label>
                <Input value={edit.language ?? ""} onChange={(e) => setEdit({ ...edit, language: e.target.value })} />
              </div>
              <div>
                <Label>Status</Label>
                <select
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                  value={edit.status ?? "published"}
                  onChange={(e) => setEdit({ ...edit, status: e.target.value })}
                >
                  <option value="published">Publicado</option>
                  <option value="draft">Rascunho</option>
                </select>
              </div>
              <div className="col-span-2">
                <Label>Descrição</Label>
                <Textarea rows={3} value={edit.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
              </div>
              <div className="col-span-2">
                <Label>Tags (separadas por vírgula)</Label>
                <Input
                  value={(edit.tags ?? []).join(", ")}
                  onChange={(e) => setEdit({ ...edit, tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean) })}
                />
              </div>
              <div>
                <Label>Capa</Label>
                <input ref={coverRef} type="file" accept="image/*" onChange={(e) => handleUpload(e, "covers")} className="hidden" />
                <Button type="button" variant="outline" onClick={() => coverRef.current?.click()} className="w-full">
                  <Upload className="h-4 w-4" /> {edit.cover_url ? "Trocar capa" : "Enviar capa"}
                </Button>
                {edit.cover_url && <img src={edit.cover_url} alt="" className="mt-2 h-20 w-20 object-cover rounded" />}
              </div>
              <div>
                <Label>Áudio (preview ou stems zip)</Label>
                <input ref={audioRef} type="file" accept="audio/*,.zip" onChange={(e) => handleUpload(e, "audio")} className="hidden" />
                <Button type="button" variant="outline" onClick={() => audioRef.current?.click()} className="w-full">
                  <Upload className="h-4 w-4" /> {edit.preview_url ? "Trocar áudio" : "Enviar áudio"}
                </Button>
                {edit.preview_url && <p className="text-xs mt-2 truncate text-muted-foreground">{edit.preview_url}</p>}
              </div>
              <label className="col-span-2 flex items-center gap-2">
                <input type="checkbox" checked={!!edit.featured} onChange={(e) => setEdit({ ...edit, featured: e.target.checked })} />
                <span className="text-sm">Destaque na home</span>
              </label>
            </div>
            <Button onClick={save} disabled={busy} className="w-full">
              {busy ? "Salvando..." : "Salvar"}
            </Button>
          </DialogContent>
        </Dialog>
              </div>

              <div className="col-span-2 border-t border-border/40 pt-4 mt-2">
                <h3 className="text-sm font-bold mb-1 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-gold" /> Entrega ao cliente
                </h3>
                <p className="text-xs text-muted-foreground mb-3">
                  O cliente recebe um PDF após a compra. Dentro do PDF inclua o link do Google Drive com os arquivos pesados.
                </p>
              </div>

              <div className="col-span-2">
                <Label className="flex items-center gap-2">
                  <ExternalLink className="h-3.5 w-3.5" /> Link do Google Drive (referência interna)
                </Label>
                <Input
                  placeholder="https://drive.google.com/..."
                  value={edit.drive_url ?? ""}
                  onChange={(e) => setEdit({ ...edit, drive_url: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <Label>PDF de entrega (com link do Drive dentro)</Label>
                <input ref={pdfRef} type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
                <Button type="button" variant="outline" onClick={() => pdfRef.current?.click()} className="w-full">
                  <FileText className="h-4 w-4" /> {edit.delivery_pdf_path ? "Trocar PDF" : "Enviar PDF"}
                </Button>
                {edit.delivery_pdf_path && (
                  <p className="text-xs mt-2 text-green-400 flex items-center gap-1">
                    <FileText className="h-3 w-3" /> PDF anexado
                  </p>
                )}
              </div>

      <div className="grid gap-3">
        {items.length === 0 && (
          <Card className="p-12 text-center text-muted-foreground bg-card/40">
            <Music className="h-10 w-10 mx-auto mb-3 opacity-50" />
            Nenhum produto. Adicione seu primeiro multitrack.
          </Card>
        )}
        {items.map((p) => (
          <Card key={p.id} className="p-4 bg-card/50 flex items-center gap-4">
            {p.cover_url ? (
              <img src={p.cover_url} alt={p.title} className="h-16 w-16 rounded object-cover" />
            ) : (
              <div className="h-16 w-16 rounded bg-muted flex items-center justify-center">
                <Music className="h-6 w-6 text-muted-foreground" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold truncate">{p.title}</h3>
                {p.featured && <span className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary rounded">DESTAQUE</span>}
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${p.status === "published" ? "bg-green-500/20 text-green-400" : "bg-muted text-muted-foreground"}`}>
                  {p.status}
                </span>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {p.artist} · {p.song_key} · {p.bpm} BPM · ${Number(p.price).toFixed(2)}
              </p>
            </div>
            <Button size="icon" variant="ghost" onClick={() => { setEdit(p); setOpen(true); }}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={() => del(p.id)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}

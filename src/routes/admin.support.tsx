import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Send, Search, MessageCircle, Mail, User2, Clock } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/support")({
  component: SupportAdmin,
});

type Ticket = {
  id: string;
  subject: string;
  status: string;
  priority: string;
  category: string;
  user_id: string | null;
  guest_email: string | null;
  guest_name: string | null;
  last_message_at: string;
  created_at: string;
};

type Message = {
  id: string;
  ticket_id: string;
  sender_id: string | null;
  sender_role: string;
  sender_name: string | null;
  message: string;
  created_at: string;
};

const statusColors: Record<string, string> = {
  open: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  pending: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  resolved: "bg-green-500/15 text-green-400 border-green-500/30",
  closed: "bg-muted text-muted-foreground border-border",
};

const priorityColors: Record<string, string> = {
  low: "text-muted-foreground",
  normal: "text-foreground",
  high: "text-orange-400",
  urgent: "text-red-400",
};

function SupportAdmin() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  async function loadTickets() {
    setLoading(true);
    const { data, error } = await supabase
      .from("support_tickets")
      .select("*")
      .order("last_message_at", { ascending: false });
    if (error) toast.error(error.message);
    else setTickets((data ?? []) as Ticket[]);
    setLoading(false);
  }

  async function loadMessages(ticketId: string) {
    const { data, error } = await supabase
      .from("support_messages")
      .select("*")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true });
    if (error) toast.error(error.message);
    else setMessages((data ?? []) as Message[]);
    setTimeout(() => scrollRef.current?.scrollTo({ top: 99999, behavior: "smooth" }), 50);
  }

  useEffect(() => {
    loadTickets();
  }, []);

  useEffect(() => {
    if (!selected) return;
    loadMessages(selected.id);
    const ch = supabase
      .channel(`ticket-${selected.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "support_messages", filter: `ticket_id=eq.${selected.id}` },
        (p) => setMessages((m) => [...m, p.new as Message])
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [selected?.id]);

  async function sendReply() {
    if (!selected || !reply.trim() || !user) return;
    setSending(true);
    const text = reply.trim();
    setReply("");
    const { error } = await supabase.from("support_messages").insert({
      ticket_id: selected.id,
      sender_id: user.id,
      sender_role: "admin",
      sender_name: "MJM Suporte",
      message: text,
    });
    if (error) {
      toast.error(error.message);
      setReply(text);
    } else {
      // bump status to pending if was open
      if (selected.status === "open") {
        await supabase.from("support_tickets").update({ status: "pending" }).eq("id", selected.id);
      }
      loadTickets();
    }
    setSending(false);
  }

  async function updateStatus(status: string) {
    if (!selected) return;
    const { error } = await supabase.from("support_tickets").update({ status }).eq("id", selected.id);
    if (error) return toast.error(error.message);
    setSelected({ ...selected, status });
    loadTickets();
    toast.success("Status atualizado");
  }

  async function updatePriority(priority: string) {
    if (!selected) return;
    const { error } = await supabase.from("support_tickets").update({ priority }).eq("id", selected.id);
    if (error) return toast.error(error.message);
    setSelected({ ...selected, priority });
    loadTickets();
  }

  const filtered = tickets.filter((t) => {
    if (filter !== "all" && t.status !== filter) return false;
    if (search && !`${t.subject} ${t.guest_email ?? ""} ${t.guest_name ?? ""}`.toLowerCase().includes(search.toLowerCase()))
      return false;
    return true;
  });

  const counts = {
    all: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    pending: tickets.filter((t) => t.status === "pending").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black mb-2">Atendimento ao cliente</h1>
        <p className="text-muted-foreground">Gerencie tickets, dúvidas e suporte dos clientes em tempo real.</p>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-6">
        {(["all", "open", "pending", "resolved"] as const).map((k) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={`p-4 rounded-xl border text-left transition ${
              filter === k ? "border-primary bg-primary/10" : "border-border/40 bg-card/40 hover:bg-card/70"
            }`}
          >
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              {k === "all" ? "Todos" : k === "open" ? "Abertos" : k === "pending" ? "Em andamento" : "Resolvidos"}
            </div>
            <div className="text-2xl font-black mt-1">{counts[k]}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-4 h-[calc(100vh-340px)] min-h-[500px]">
        {/* Ticket list */}
        <Card className="bg-card/50 border-border/40 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-border/40">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar tickets..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
          </div>
          <div className="flex-1 overflow-auto">
            {loading ? (
              <div className="p-8 flex justify-center">
                <Loader2 className="animate-spin text-primary" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                <MessageCircle className="mx-auto mb-2 opacity-50" />
                Nenhum ticket encontrado.
              </div>
            ) : (
              filtered.map((t) => {
                const active = selected?.id === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelected(t)}
                    className={`w-full text-left p-4 border-b border-border/40 transition ${
                      active ? "bg-primary/10" : "hover:bg-muted/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="font-medium text-sm line-clamp-1">{t.subject}</div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusColors[t.status] ?? ""}`}>
                        {t.status}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                      <User2 className="h-3 w-3" />
                      <span className="truncate">{t.guest_name ?? t.guest_email ?? "Cliente"}</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(t.last_message_at).toLocaleString()}
                      <span className={`ml-auto font-medium ${priorityColors[t.priority] ?? ""}`}>{t.priority}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {/* Conversation */}
        <Card className="bg-card/50 border-border/40 flex flex-col overflow-hidden">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageCircle className="mx-auto h-10 w-10 mb-2 opacity-50" />
                Selecione um ticket para responder
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-border/40 flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-bold truncate">{selected.subject}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                    <Mail className="h-3 w-3" />
                    {selected.guest_email ?? "Cliente registrado"}
                    {selected.guest_name && <> · {selected.guest_name}</>}
                  </div>
                </div>
                <Select value={selected.priority} onValueChange={updatePriority}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Baixa</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">Alta</SelectItem>
                    <SelectItem value="urgent">Urgente</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selected.status} onValueChange={updateStatus}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Aberto</SelectItem>
                    <SelectItem value="pending">Em andamento</SelectItem>
                    <SelectItem value="resolved">Resolvido</SelectItem>
                    <SelectItem value="closed">Fechado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div ref={scrollRef} className="flex-1 overflow-auto p-6 space-y-3 bg-background/30">
                {messages.map((m) => {
                  const isAdmin = m.sender_role === "admin";
                  return (
                    <div key={m.id} className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                          isAdmin
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-card border border-border/40 rounded-bl-sm"
                        }`}
                      >
                        <div className="text-[11px] opacity-70 mb-0.5">
                          {m.sender_name ?? (isAdmin ? "Admin" : "Cliente")} ·{" "}
                          {new Date(m.created_at).toLocaleString()}
                        </div>
                        <div className="whitespace-pre-wrap">{m.message}</div>
                      </div>
                    </div>
                  );
                })}
                {messages.length === 0 && (
                  <div className="text-center text-sm text-muted-foreground py-8">Nenhuma mensagem ainda.</div>
                )}
              </div>

              <div className="p-4 border-t border-border/40 flex gap-2">
                <Textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Escreva sua resposta..."
                  className="min-h-[60px] resize-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) sendReply();
                  }}
                />
                <Button onClick={sendReply} disabled={sending || !reply.trim()} className="self-end">
                  {sending ? <Loader2 className="animate-spin" /> : <Send />}
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

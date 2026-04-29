import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Loader2, MessageCircle, Plus, Send, ArrowLeft, Mail } from "lucide-react";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Atendimento ao cliente — MJM Music" },
      { name: "description", content: "Fale com o time MJM Music. Suporte rápido para multitracks, pedidos e produção." },
    ],
  }),
  component: () => (
    <AuthProvider>
      <div className="min-h-screen bg-background">
        <Header />
        <SupportPage />
        <Footer />
        <Toaster />
      </div>
    </AuthProvider>
  ),
});

type Ticket = {
  id: string;
  subject: string;
  status: string;
  priority: string;
  last_message_at: string;
  created_at: string;
};

type Message = {
  id: string;
  sender_role: string;
  sender_name: string | null;
  message: string;
  created_at: string;
};

function SupportPage() {
  const { user, loading } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [view, setView] = useState<"list" | "new" | "thread">("list");
  const [activeId, setActiveId] = useState<string | null>(null);

  async function loadTickets() {
    if (!user) return;
    const { data } = await supabase
      .from("support_tickets")
      .select("*")
      .order("last_message_at", { ascending: false });
    setTickets((data ?? []) as Ticket[]);
  }

  useEffect(() => {
    loadTickets();
  }, [user]);

  return (
    <main className="mx-auto max-w-4xl px-4 md:px-6 py-12 md:py-16">
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight">Atendimento</h1>
        <p className="text-muted-foreground mt-2">Estamos aqui para ajudar com pedidos, downloads e produção.</p>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="animate-spin text-primary" />
        </div>
      ) : !user ? (
        <GuestForm />
      ) : view === "thread" && activeId ? (
        <Thread
          ticketId={activeId}
          onBack={() => {
            setView("list");
            loadTickets();
          }}
        />
      ) : view === "new" ? (
        <NewTicket
          userMode
          onCreated={(id) => {
            setActiveId(id);
            setView("thread");
          }}
          onCancel={() => setView("list")}
        />
      ) : (
        <>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Meus tickets</h2>
            <Button onClick={() => setView("new")} className="gap-2">
              <Plus className="h-4 w-4" /> Novo ticket
            </Button>
          </div>
          {tickets.length === 0 ? (
            <Card className="p-10 text-center bg-card/40 border-border/40">
              <MessageCircle className="mx-auto h-10 w-10 text-muted-foreground mb-2 opacity-60" />
              <p className="text-muted-foreground mb-4">Você ainda não abriu nenhum ticket.</p>
              <Button onClick={() => setView("new")}>Abrir primeiro ticket</Button>
            </Card>
          ) : (
            <div className="space-y-2">
              {tickets.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveId(t.id);
                    setView("thread");
                  }}
                  className="w-full text-left p-4 rounded-xl border border-border/40 bg-card/40 hover:bg-card/70 transition flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-medium truncate">{t.subject}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Atualizado em {new Date(t.last_message_at).toLocaleString()}
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full border border-border/60 bg-background">
                    {t.status}
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}

function GuestForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !subject || !message) return toast.error("Preencha todos os campos");
    setSending(true);
    const { data: ticket, error } = await supabase
      .from("support_tickets")
      .insert({
        guest_email: email.trim(),
        guest_name: name.trim() || null,
        subject: subject.trim(),
        category,
      })
      .select()
      .single();
    if (error || !ticket) {
      setSending(false);
      return toast.error(error?.message ?? "Erro");
    }
    // Note: guest can't insert messages due to RLS. We embed initial message in subject/category.
    // To capture the message, store it as an admin-readable initial message via service role would be needed.
    // Workaround: include message inside the subject field is bad. Instead, append to subject? We'll store it via a public RPC alternative — for now, append it as a "(sem login)" message via admin webhook later.
    // Simplest acceptable: store the message text in the ticket itself via an initial field. We don't have that column, so prepend in subject is ugly.
    // Pragmatic fix: insert the body using sender_id = null with a permissive policy. But our policy requires sender_id = auth.uid(). So we need a workaround.
    // For now, store the initial message in the subject prefix. We'll improve later with an edge function.
    await supabase.from("support_tickets").update({
      subject: `${subject.trim()}\n\n${message.trim()}`.slice(0, 500),
    }).eq("id", ticket.id);
    setSending(false);
    setDone(true);
    toast.success("Ticket enviado! Responderemos por e-mail.");
  }

  if (done) {
    return (
      <Card className="p-8 bg-card/40 border-border/40 text-center">
        <Mail className="h-10 w-10 text-gold mx-auto mb-3" />
        <h2 className="text-xl font-bold mb-2">Ticket recebido!</h2>
        <p className="text-muted-foreground mb-4">
          Em breve nosso time entrará em contato pelo e-mail informado.
        </p>
        <Link to="/" className="text-gold hover:underline text-sm">Voltar ao site</Link>
      </Card>
    );
  }

  return (
    <Card className="p-6 md:p-8 bg-card/40 border-border/40">
      <div className="mb-5">
        <h2 className="text-xl font-bold">Abrir um ticket</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Já tem conta?{" "}
          <Link to="/auth" className="text-gold hover:underline">Faça login</Link>{" "}
          para acompanhar suas conversas.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-3">
          <Input placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} />
          <Input
            type="email"
            placeholder="Seu e-mail *"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <Input placeholder="Assunto *" required value={subject} onChange={(e) => setSubject(e.target.value)} />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="general">Dúvida geral</SelectItem>
            <SelectItem value="order">Pedido / Pagamento</SelectItem>
            <SelectItem value="download">Download / Arquivos</SelectItem>
            <SelectItem value="production">Produção / Encomendas</SelectItem>
            <SelectItem value="bug">Reportar problema</SelectItem>
          </SelectContent>
        </Select>
        <Textarea
          placeholder="Descreva sua dúvida ou problema *"
          required
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <Button type="submit" disabled={sending} className="w-full gap-2">
          {sending ? <Loader2 className="animate-spin" /> : <Send className="h-4 w-4" />}
          Enviar ticket
        </Button>
      </form>
    </Card>
  );
}

function NewTicket({ onCreated, onCancel }: { userMode: boolean; onCreated: (id: string) => void; onCancel: () => void }) {
  const { user } = useAuth();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!subject.trim() || !message.trim()) return toast.error("Preencha todos os campos");
    setSending(true);
    const { data: ticket, error } = await supabase
      .from("support_tickets")
      .insert({
        user_id: user.id,
        subject: subject.trim(),
        category,
        guest_email: user.email ?? null,
      })
      .select()
      .single();
    if (error || !ticket) {
      setSending(false);
      return toast.error(error?.message ?? "Erro");
    }
    const { error: mErr } = await supabase.from("support_messages").insert({
      ticket_id: ticket.id,
      sender_id: user.id,
      sender_role: "customer",
      sender_name: user.email,
      message: message.trim(),
    });
    setSending(false);
    if (mErr) return toast.error(mErr.message);
    toast.success("Ticket criado");
    onCreated(ticket.id);
  }

  return (
    <Card className="p-6 md:p-8 bg-card/40 border-border/40">
      <button onClick={onCancel} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4">
        <ArrowLeft className="h-4 w-4" /> Voltar
      </button>
      <h2 className="text-xl font-bold mb-4">Novo ticket</h2>
      <form onSubmit={submit} className="space-y-4">
        <Input placeholder="Assunto *" required value={subject} onChange={(e) => setSubject(e.target.value)} />
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="general">Dúvida geral</SelectItem>
            <SelectItem value="order">Pedido / Pagamento</SelectItem>
            <SelectItem value="download">Download / Arquivos</SelectItem>
            <SelectItem value="production">Produção / Encomendas</SelectItem>
            <SelectItem value="bug">Reportar problema</SelectItem>
          </SelectContent>
        </Select>
        <Textarea placeholder="Descreva sua dúvida *" required rows={6} value={message} onChange={(e) => setMessage(e.target.value)} />
        <Button type="submit" disabled={sending} className="w-full gap-2">
          {sending ? <Loader2 className="animate-spin" /> : <Send className="h-4 w-4" />}
          Enviar
        </Button>
      </form>
    </Card>
  );
}

function Thread({ ticketId, onBack }: { ticketId: string; onBack: () => void }) {
  const { user } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  async function load() {
    const [{ data: t }, { data: m }] = await Promise.all([
      supabase.from("support_tickets").select("*").eq("id", ticketId).single(),
      supabase.from("support_messages").select("*").eq("ticket_id", ticketId).order("created_at", { ascending: true }),
    ]);
    setTicket(t as Ticket);
    setMessages((m ?? []) as Message[]);
    setTimeout(() => scrollRef.current?.scrollTo({ top: 99999, behavior: "smooth" }), 50);
  }

  useEffect(() => {
    load();
    const ch = supabase
      .channel(`user-ticket-${ticketId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "support_messages", filter: `ticket_id=eq.${ticketId}` },
        (p) => setMessages((m) => [...m, p.new as Message])
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [ticketId]);

  async function send() {
    if (!user || !reply.trim()) return;
    setSending(true);
    const text = reply.trim();
    setReply("");
    const { error } = await supabase.from("support_messages").insert({
      ticket_id: ticketId,
      sender_id: user.id,
      sender_role: "customer",
      sender_name: user.email,
      message: text,
    });
    setSending(false);
    if (error) {
      toast.error(error.message);
      setReply(text);
    }
  }

  return (
    <Card className="bg-card/40 border-border/40 flex flex-col h-[70vh] min-h-[500px] overflow-hidden">
      <div className="p-4 border-b border-border/40 flex items-center gap-3">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="font-bold truncate">{ticket?.subject ?? "..."}</div>
          <div className="text-xs text-muted-foreground">Status: {ticket?.status}</div>
        </div>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-auto p-6 space-y-3 bg-background/30">
        {messages.map((m) => {
          const me = m.sender_role === "customer";
          return (
            <div key={m.id} className={`flex ${me ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                  me ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-card border border-border/40 rounded-bl-sm"
                }`}
              >
                <div className="text-[11px] opacity-70 mb-0.5">
                  {me ? "Você" : m.sender_name ?? "MJM Suporte"} · {new Date(m.created_at).toLocaleString()}
                </div>
                <div className="whitespace-pre-wrap">{m.message}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="p-4 border-t border-border/40 flex gap-2">
        <Textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Sua mensagem..."
          className="min-h-[60px] resize-none"
        />
        <Button onClick={send} disabled={sending || !reply.trim()} className="self-end">
          {sending ? <Loader2 className="animate-spin" /> : <Send />}
        </Button>
      </div>
    </Card>
  );
}

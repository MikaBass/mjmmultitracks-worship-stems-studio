import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Mail, MessageCircle, Instagram, Send } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — MJM Music | Get in Touch" },
      { name: "description", content: "Reach out for custom multitracks, production services, partnership inquiries or support. WhatsApp, email and Instagram." },
      { property: "og:title", content: "Contact MJM Music" },
      { property: "og:description", content: "Get in touch with our team for custom productions and partnerships." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="mx-auto max-w-7xl px-6 py-24 md:py-32">
        <div className="grid lg:grid-cols-2 gap-16">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">Contact</p>
            <h1 className="font-display text-5xl md:text-6xl leading-[1.05] mb-6">
              Let's <span className="text-gradient-gold italic">talk</span>.
            </h1>
            <p className="text-lg text-muted-foreground max-w-md mb-12">
              We respond to every message within 24 hours. Whether it's a custom track or a quick question,
              we'd love to hear from you.
            </p>

            <div className="space-y-4">
              {[
                { icon: MessageCircle, label: "WhatsApp", value: "+1 (555) 123-4567", href: "https://wa.me/15551234567", accent: "WhatsApp us" },
                { icon: Mail, label: "Email", value: "hello@mjmmusic.com", href: "mailto:hello@mjmmusic.com", accent: "Email" },
                { icon: Instagram, label: "Instagram", value: "@mjmmusic", href: "https://instagram.com/mjmmusic", accent: "Follow" },
              ].map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  className="flex items-center gap-4 p-5 rounded-xl bg-gradient-card border border-border/60 hover:border-gold/50 transition-all group"
                >
                  <div className="h-12 w-12 rounded-lg bg-gold/10 border border-gold/30 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                    <c.icon className="h-5 w-5 text-gold" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground">{c.label}</p>
                    <p className="text-foreground">{c.value}</p>
                  </div>
                  <span className="text-xs text-gold opacity-0 group-hover:opacity-100 transition-opacity">{c.accent} →</span>
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-card border border-border/60 p-8 md:p-10">
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <div className="h-16 w-16 rounded-full bg-gradient-gold flex items-center justify-center mb-6">
                  <Send className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="font-display text-3xl mb-3">Message sent</h3>
                <p className="text-muted-foreground">We'll be back in touch within 24 hours.</p>
              </div>
            ) : (
              <form
                className="space-y-5"
                onSubmit={(e) => { e.preventDefault(); setSent(true); }}
              >
                <h2 className="font-display text-3xl mb-6">Send a message</h2>
                <Field label="Name" id="name"><input id="name" required className="input-field" /></Field>
                <Field label="Email" id="email"><input id="email" type="email" required className="input-field" /></Field>
                <Field label="Subject" id="subject"><input id="subject" className="input-field" /></Field>
                <Field label="Message" id="message">
                  <textarea id="message" rows={5} required className="input-field resize-none" />
                </Field>
                <button className="w-full h-12 rounded-md bg-gradient-gold text-primary-foreground font-medium shadow-gold hover:shadow-glow transition-all inline-flex items-center justify-center gap-2">
                  Send message <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />

      <style>{`
        .input-field {
          width: 100%;
          height: 2.75rem;
          padding: 0 0.875rem;
          border-radius: 0.5rem;
          background: var(--background);
          border: 1px solid var(--border);
          color: var(--foreground);
          font-size: 0.875rem;
          transition: border-color 0.2s;
        }
        textarea.input-field { height: auto; padding: 0.75rem 0.875rem; }
        .input-field:focus { outline: none; border-color: var(--gold); }
      `}</style>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">{label}</label>
      {children}
    </div>
  );
}

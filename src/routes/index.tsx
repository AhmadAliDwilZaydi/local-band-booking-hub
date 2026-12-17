import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Splash } from "@/components/AppShell";
import { Field, inputClass } from "@/components/Field";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { USERS } from "@/lib/seed";
import { actions, useCurrentUser, useHydrated } from "@/lib/store";
import type { User } from "@/lib/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GigConnect — Pesan Band Lokal untuk Acara Anda" },
      {
        name: "description",
        content:
          "GigConnect memudahkan Anda mencari dan memesan jasa band lokal untuk pernikahan, acara kantor, dan pesta. Masuk dengan akun demo admin atau client.",
      },
      { property: "og:title", content: "GigConnect — Pesan Band Lokal untuk Acara Anda" },
      {
        property: "og:description",
        content: "Cari, pesan, dan kelola jasa band lokal dalam satu aplikasi.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (hydrated && user) {
      void navigate({ to: user.role === "admin" ? "/admin" : "/client", replace: true });
    }
  }, [hydrated, user, navigate]);

  if (!hydrated || user) return <Splash />;

  const signIn = (mail: string, pass: string) => {
    const found = actions.login(mail, pass);
    if (!found) {
      setError("Email atau kata sandi salah.");
      return;
    }
    setError("");
    toast.success(`Selamat datang, ${found.name}!`);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError("Isi email dan kata sandi.");
      return;
    }
    signIn(email, password);
  };

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-background px-6 pt-14 pb-8 shadow-2xl">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-stage" />
      <div className="relative">
        <Logo />
        <h1 className="mt-10 text-4xl leading-[1.05] font-extrabold">
          Panggung Anda,
          <br />
          <span className="text-gradient-primary">band pilihan Anda.</span>
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Cari dan pesan band lokal untuk acara Anda dalam beberapa ketukan.
        </p>
      </div>

      <form onSubmit={onSubmit} className="relative mt-9 space-y-4" noValidate>
        <Field id="email" label="Email">
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field id="password" label="Kata sandi">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Kata sandi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </Field>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          className="h-12 w-full rounded-2xl bg-gradient-primary text-base font-semibold text-primary-foreground shadow-glow hover:opacity-90"
        >
          Masuk
        </Button>
      </form>

      <section className="relative mt-9" aria-labelledby="demo-title">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <h2 id="demo-title" className="font-sans text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            Login demo
          </h2>
          <span className="h-px flex-1 bg-border" />
        </div>
        <div className="mt-4 grid gap-3">
          {USERS.map((u) => (
            <DemoButton key={u.id} user={u} onPick={() => signIn(u.email, u.password)} />
          ))}
        </div>
      </section>
    </div>
  );
}

function DemoButton({ user, onPick }: { user: User; onPick: () => void }) {
  const isAdmin = user.role === "admin";
  const Icon = isAdmin ? ShieldCheck : UserRound;
  return (
    <button
      type="button"
      onClick={onPick}
      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3.5 rounded-3xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-primary-glow">
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold">
          Masuk sebagai {isAdmin ? "Admin" : "Client"}
        </span>
        <span className="block truncate text-sm text-muted-foreground">
          {user.email} · {user.password}
        </span>
      </span>
    </button>
  );
}

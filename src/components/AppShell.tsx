import { Link, useNavigate, type LinkProps } from "@tanstack/react-router";
import { ArrowLeft, LogOut, type LucideIcon } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";

import { LogoMark } from "@/components/Logo";
import { actions, useCurrentUser, useHydrated } from "@/lib/store";
import type { Role } from "@/lib/types";

export interface NavItem {
  to: NonNullable<LinkProps["to"]>;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export function Splash() {
  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col items-center justify-center gap-4 bg-background"
      role="status"
      aria-label="Memuat"
    >
      <LogoMark className="size-14 animate-pulse" />
      <p className="text-sm text-muted-foreground">Memuat…</p>
    </div>
  );
}

/** Phone-width frame with a role guard and the bottom navigation. */
export function AppShell({
  role,
  nav,
  children,
}: {
  role: Role;
  nav: NavItem[];
  children: ReactNode;
}) {
  const hydrated = useHydrated();
  const user = useCurrentUser();
  const navigate = useNavigate();
  const allowed = hydrated && user?.role === role;

  useEffect(() => {
    if (!hydrated || allowed) return;
    if (!user) void navigate({ to: "/", replace: true });
    else void navigate({ to: user.role === "admin" ? "/admin" : "/client", replace: true });
  }, [hydrated, allowed, user, navigate]);

  if (!allowed) return <Splash />;

  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-[430px] bg-background shadow-2xl">
      <main className="pb-safe-nav">{children}</main>
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px] border-t border-border bg-card/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        <ul className="flex items-stretch justify-around px-2">
          {nav.map((item) => (
            <li key={item.label} className="flex-1">
              <Link
                to={item.to}
                activeOptions={{ exact: item.exact ?? false, includeSearch: false }}
                className="group flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground transition-colors"
                activeProps={{ className: "text-foreground", "aria-current": "page" }}
              >
                <span className="flex h-8 w-14 items-center justify-center rounded-full transition-colors group-aria-[current=page]:bg-primary group-aria-[current=page]:text-primary-foreground group-aria-[current=page]:shadow-glow">
                  <item.icon className="size-5" />
                </span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export function LogoutButton() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      aria-label="Keluar"
      onClick={() => {
        actions.logout();
        toast.success("Anda telah keluar.");
        void navigate({ to: "/", replace: true });
      }}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <LogOut className="size-[18px]" />
    </button>
  );
}

export function PageHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 pt-6 pb-4">
      <div className="min-w-0">
        {eyebrow ? <p className="truncate text-sm text-muted-foreground">{eyebrow}</p> : null}
        <h1 className="truncate text-2xl font-bold">{title}</h1>
      </div>
      {action ?? <LogoutButton />}
    </header>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mx-5 flex flex-col items-center rounded-3xl border border-dashed border-border bg-card/50 px-6 py-10 text-center">
      <span className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-accent text-primary-glow">
        <Icon className="size-6" />
      </span>
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Chip({
  active,
  children,
  ...props
}: { active: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={
        "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring " +
        (active
          ? "border-transparent bg-primary text-primary-foreground shadow-glow"
          : "border-border bg-card text-muted-foreground hover:text-foreground")
      }
      {...props}
    >
      {children}
    </button>
  );
}

export function BackLink(props: { label: string } & Pick<LinkProps, "to" | "params">) {
  const { label, ...link } = props;
  return (
    <Link
      {...link}
      aria-label={label}
      className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-surface/70 text-foreground backdrop-blur-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ArrowLeft className="size-5" />
    </Link>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BrainCircuit,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareCode,
  Settings,
  X,
} from "lucide-react";
import { API_CONFIGURED, USING_MOCK_DATA } from "@/lib/config";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/repositories", label: "Repositories", icon: FolderGit2 },
  { href: "/reviews", label: "Code Reviews", icon: MessageSquareCode },
  { href: "/memory", label: "Hindsight Memory", icon: BrainCircuit },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/review-code", label: "Review Code", icon: MessageSquareCode },
];

function BrandMark({ size = "md" }: { size?: "sm" | "md" }) {
  const box = size === "sm" ? "size-8" : "size-9";
  return (
    <div
      className={`${box} flex items-center justify-center rounded-sm border border-secondary bg-primary-container`}
    >
      <BrainCircuit className="size-5 text-secondary" aria-hidden="true" />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isAuthPage = ["/login", "/signup", "/forgot-password", "/reset-password"].includes(pathname);

  if (isAuthPage) return <>{children}</>;

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-outline-variant bg-surface-container-low px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <BrandMark size="sm" />
          <span className="font-heading text-headline-sm">CodeMind AI</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="sidebar-nav"
          className="inline-flex size-9 items-center justify-center rounded-sm border border-outline-variant bg-surface-container"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </header>

      <aside
        id="sidebar-nav"
        className={`${open ? "flex" : "hidden"} flex-col justify-between border-r border-outline-variant bg-surface-container-low p-4 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0`}
      >
        <div className="flex flex-col gap-6">
          <div className="hidden items-center gap-3 px-2 pt-1 lg:flex">
            <BrandMark />
            <div>
              <p className="font-heading text-title-md leading-tight">CodeMind AI</p>
              <p className="font-mono text-mono-sm text-secondary">Personal Hindsight Memory</p>
            </div>
          </div>

          <nav aria-label="Primary" className="flex flex-col gap-1">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-sm px-3 py-2.5 transition-colors duration-150 ${active
                      ? "bg-primary-container text-on-primary-container"
                      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                    }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                  <span className="text-label-lg">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 rounded-md border border-outline-variant bg-surface-container p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-sm text-secondary">
              {USING_MOCK_DATA ? "SAMPLE DATA MODE" : API_CONFIGURED ? "API CONNECTED" : "API NOT CONFIGURED"}
            </span>
            <span
              className={`size-2 rounded-full ${USING_MOCK_DATA || !API_CONFIGURED ? "bg-warning" : "bg-success"}`}
              aria-hidden="true"
            />
          </div>
          <p className="text-pretty text-body-sm text-on-surface-variant">
            {USING_MOCK_DATA
              ? "UI preview using realistic mock data. External services not connected."
              : API_CONFIGURED ? "FastAPI is connected; your dashboard shows your own saved activity." : "Configure the CodeMind API URL in the environment before using live features."}
          </p>
          <div className="flex items-center justify-between border-t border-outline-variant pt-1">
            <span className="font-mono text-mono-sm text-outline">FastAPI Client</span>
            <span className={`text-label-sm ${API_CONFIGURED ? "text-info" : "text-warning"}`}>{API_CONFIGURED ? "Configured" : "Missing URL"}</span>
          </div>
          <form action="/auth/signout" method="post" className="border-t border-outline-variant pt-2">
            <button type="submit" className="flex w-full items-center gap-2 rounded-sm px-2 py-2 text-label-md text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface">
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main className="flex min-w-0 max-w-[1440px] flex-1 flex-col gap-8 p-6 lg:p-8">{children}</main>
    </div>
  );
}

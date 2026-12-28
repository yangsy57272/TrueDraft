"use client";
import { Dialog } from "radix-ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { SignOutButton } from "./SignOutButton";

export type NavLink = { href: string; label: string };

export function PrimaryNav({ links }: { links: NavLink[] }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const active = links.filter(link => pathname === link.href || pathname.startsWith(link.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href
    ?? (pathname.startsWith("/essays/") ? "/dashboard" : undefined);

  return (
    <nav aria-label={t("nav.primary")} className="hidden min-w-0 lg:block">
      <ul className="flex items-center gap-1 text-sm">
        {links.map(link => (
          <li key={link.href}>
            <Link href={link.href} aria-current={pathname === link.href ? "page" : undefined}
              className={`block whitespace-nowrap rounded-lg px-2.5 py-2 font-medium no-underline transition-colors ${active === link.href ? "bg-teal-soft text-teal-dark" : "text-ink-soft hover:bg-paper-2 hover:text-ink"}`}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** A single menu makes the complete product navigation available at every screen size. */
export function NavigationMenu({ links, accountLinks, signedIn }: { links: NavLink[]; signedIn: boolean; accountLinks: NavLink[] }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [openedOn, setOpenedOn] = useState(pathname);
  if (open && openedOn !== pathname) {
    setOpenedOn(pathname);
    setOpen(false);
  }

  const publicLinks = links.filter(link => !accountLinks.some(account => account.href === link.href));
  const groups = [
    ...(signedIn ? [{ title: locale === "zh-CN" ? "我的工作台" : "My workspace", items: accountLinks }] : []),
    { title: locale === "zh-CN" ? "学习与帮助" : "Explore & help", items: publicLinks },
  ];
  return (
    <Dialog.Root open={open} onOpenChange={next => {
      setOpen(next);
      if (next) setOpenedOn(pathname);
    }}>
      <Dialog.Trigger className="btn btn-secondary btn-sm shrink-0" aria-label={t("nav.menu")}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span>{t("nav.menu")}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/35" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-[min(23rem,100vw)] flex-col gap-4 overflow-y-auto overscroll-contain border-l border-line bg-card p-5 shadow-xl">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <Dialog.Title className="font-serif text-xl font-semibold">{t("nav.menu")}</Dialog.Title>
            <Dialog.Description className="sr-only">{t("nav.primary")}</Dialog.Description>
            <Dialog.Close className="btn btn-ghost btn-sm" aria-label={t("nav.closeMenu")}>
              <span aria-hidden="true">✕</span>
            </Dialog.Close>
          </div>
          <nav aria-label={t("nav.primary")} className="space-y-5">
            {groups.map(group => (
              <section key={group.title}>
                <h2 className="mb-2 px-2 font-sans text-sm font-semibold text-ink-soft">{group.title}</h2>
                <ul className="space-y-0.5">
                  {group.items.map(link => (
                    <li key={link.href}>
                      <Link href={link.href} onClick={() => setOpen(false)}
                        className="block rounded-lg px-3 py-2.5 text-ink no-underline hover:bg-paper-2 aria-[current=page]:bg-teal-soft aria-[current=page]:font-semibold aria-[current=page]:text-teal-dark"
                        aria-current={pathname === link.href ? "page" : undefined}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
          <div className="mt-auto space-y-3 border-t border-line pt-4">
            <LanguageSwitcher />
            {signedIn ? (
              <SignOutButton className="btn btn-secondary w-full" />
            ) : (
              <Link href="/sign-in" className="btn btn-primary w-full" onClick={() => setOpen(false)}>{t("nav.signIn")}</Link>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

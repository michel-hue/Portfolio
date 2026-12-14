"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Briefcase,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  User,
  Wrench,
} from "lucide-react";
import { logout } from "@/actions/auth";
import styles from "./Sidebar.module.css";

const LINKS = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/projets", label: "Projets", icon: FolderKanban },
  { href: "/admin/competences", label: "Compétences", icon: Wrench },
  { href: "/admin/parcours", label: "Parcours", icon: Briefcase },
  { href: "/admin/certifications", label: "Certifications", icon: Award },
  { href: "/admin/profil", label: "Profil", icon: User },
  { href: "/admin/messages", label: "Messages", icon: Mail },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

export function Sidebar() {
  const pathname = usePathname();
  // Mobile : navigation repliée derrière un bouton menu, refermée à chaque changement de page.
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  return (
    <aside className={styles.sidebar} data-open={open ? "" : undefined}>
      <div className={styles.top}>
        <Link href="/admin" className={styles.brand}>
          <span>
            archange<span className={styles.dot}>.</span>
          </span>
          <span className={styles.badge}>admin</span>
        </Link>

        <button
          type="button"
          className={styles.toggle}
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="admin-menu"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        >
          <span aria-hidden="true" className={styles.burger}>
            <span className={styles.line} />
            <span className={styles.line} />
          </span>
        </button>
      </div>

      <div id="admin-menu" className={styles.panel}>
        <nav aria-label="Navigation admin" className={styles.nav}>
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={styles.link}
              aria-current={isActive(pathname, href) ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>

        <div className={styles.footer}>
          <a href="/" target="_blank" rel="noopener noreferrer" className={styles.link}>
            <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
            Voir le site
          </a>
          <form action={logout}>
            <button type="submit" className={styles.link}>
              <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
              Se déconnecter
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}

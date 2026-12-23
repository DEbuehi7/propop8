import Link from "next/link";
import { launchpadTiles } from "./launchpadTiles";
import s from "./AdminLaunchpad.module.css";

export default function AdminLaunchpad() {
  return (
    <nav className={s.pad} aria-label="Admin launchpad">
      {launchpadTiles().map((t) => (
        <Link key={t.href} href={t.href} className={s.tile} style={{ ["--a" as string]: t.accent }}>
          <span className={s.bar} aria-hidden />
          <strong>{t.title}</strong>
          <span>{t.sub}</span>
          <em aria-hidden>→</em>
        </Link>
      ))}
    </nav>
  );
}

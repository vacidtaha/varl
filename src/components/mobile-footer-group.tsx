"use client";

import { useId, useState } from "react";
import Link from "next/link";
import type { FooterGroup } from "./footer-accordion";
import styles from "./footer.module.css";

export default function MobileFooterGroup({ group }: { group: FooterGroup }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className={styles.mobileGroup} data-open={open}>
      <h3 className={styles.mobileHeading}>
        <button
          type="button"
          className={styles.mobileTrigger}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
        >
          {group.title}
          <svg className={styles.chevron} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </h3>
      <div id={panelId} className={styles.mobilePanel} aria-hidden={!open} inert={!open}>
        <div className={styles.mobilePanelInner}>
          <ul className={styles.mobileLinks}>
            {group.links.map(({ href, label }) => (
              <li key={href}><Link href={href}>{label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

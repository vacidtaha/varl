import Link from "next/link";
import styles from "./footer.module.css";

export type FooterGroup = {
  title: string;
  links: { href: string; label: string }[];
};

const columns = [
  ["Work", "Responsibility"],
  ["Research"],
  ["Company"],
  ["Government", "Terms and policies"],
];

export default function FooterNavigation({ groups }: { groups: FooterGroup[] }) {
  return (
    <>
      <div className={styles.columns}>
        {columns.map((titles) => (
          <div key={titles[0]} className={styles.column}>
            {titles.map((title) => {
              const group = groups.find((item) => item.title === title);
              if (!group) return null;
              return (
                <div key={group.title} className={styles.group}>
                  <h3 className={styles.heading}>{group.title}</h3>
                  <ul className={styles.links}>
                    {group.links.map(({ href, label }) => (
                      <li key={href}>
                        <Link href={href}>{label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className={styles.mobileGroups}>
        {groups.map((group) => (
          <details key={group.title} className={styles.mobileGroup}>
            <summary className={styles.mobileSummary}>
              {group.title}
              <svg className={styles.chevron} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </summary>
            <ul className={styles.mobileLinks}>
              {group.links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </>
  );
}

import Link from "next/link";
import styles from "./footer.module.css";
import MobileFooterGroup from "./mobile-footer-group";

export type FooterGroup = {
  title: string;
  links: { href: string; label: string }[];
};

const columns = [
  ["Work"],
  ["Research"],
  ["Research Resources", "Responsibility"],
  ["Company"],
  ["Corporate", "Government"],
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
          <MobileFooterGroup key={group.title} group={group} />
        ))}
      </div>
    </>
  );
}

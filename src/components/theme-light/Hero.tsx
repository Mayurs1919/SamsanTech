import type { ReactNode } from "react";
import { Eyebrow } from "./Eyebrow";
import { StatTile } from "./StatTile";

export function Hero({ eyebrow, title, description, children, className = "", eyebrowClassName = "", layout = "single", align = "start", stats = [] }: {
  eyebrow?: string;
  title: ReactNode;
  description: ReactNode;
  children?: ReactNode;
  className?: string;
  eyebrowClassName?: string;
  layout?: "single" | "split";
  align?: "start" | "center";
  stats?: { value: string; label: string }[];
}) {
  return (
    <section className={`tl-hero ${layout === "split" ? "tl-hero--split" : ""} ${className}`.trim()}>
      <div className="tl-container">
        <div className="tl-hero__layout">
          <div className={`tl-hero__copy tl-hero__copy--enter ${align === "center" ? "tl-hero__copy--center" : ""}`.trim()}>
            {eyebrow && <Eyebrow className={eyebrowClassName} tone="dark">{eyebrow}</Eyebrow>}
            <h1>{title}</h1>
            <p>{description}</p>
            {children}
          </div>
          {layout === "split" && <div className="tl-hero__stats">{stats.map(stat => <StatTile key={`${stat.value}-${stat.label}`} {...stat} />)}</div>}
        </div>
      </div>
    </section>
  );
}

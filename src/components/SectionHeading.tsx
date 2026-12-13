import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
  icon?: ReactNode;
}

export default function SectionHeading({ eyebrow, title, description, icon }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div className="section-eyebrow"><span className="eyebrow-line" />{icon}<span>{eyebrow}</span></div>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

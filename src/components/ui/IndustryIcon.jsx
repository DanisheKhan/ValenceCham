import {
  Atom,
  Cog,
  Droplets,
  Factory,
  FlaskConical,
  Fuel,
  Layers,
  ScrollText,
} from "lucide-react";

const ICON_MAP = {
  fuel: Fuel,
  layers: Layers,
  atom: Atom,
  factory: Factory,
  droplets: Droplets,
  cog: Cog,
  scroll: ScrollText,
  flask: FlaskConical,
};

export function IndustryIcon({ name, className = "size-4" }) {
  const Icon = ICON_MAP[name] ?? FlaskConical;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}

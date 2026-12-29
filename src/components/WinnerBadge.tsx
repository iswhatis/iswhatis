import { Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function WinnerBadge({ label = "Winner" }: { label?: string }) {
  return (
    <Badge className="border-accent bg-accent text-accent-ink">
      <Trophy aria-hidden="true" />
      {label}
    </Badge>
  );
}

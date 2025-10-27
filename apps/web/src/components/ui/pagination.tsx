import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Pagination({
  page,
  totalPages,
  hasNext,
  hasPrev,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
  onPageChange: (page: number) => void;
}) {
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    if (totalPages <= 5) return i + 1;
    if (page <= 3) return i + 1;
    if (page >= totalPages - 2) return totalPages - 4 + i;
    return page - 2 + i;
  });

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="text-muted-foreground text-sm">
        Page {page} of {totalPages}
      </div>
      <div className="flex items-center gap-1">
        <Button
          disabled={!hasPrev}
          onClick={() => onPageChange(page - 1)}
          size="sm"
          variant="outline"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        {pages.map((p) => (
          <Button
            key={p}
            onClick={() => onPageChange(p)}
            size="sm"
            variant={p === page ? "default" : "outline"}
          >
            {p}
          </Button>
        ))}
        <Button
          disabled={!hasNext}
          onClick={() => onPageChange(page + 1)}
          size="sm"
          variant="outline"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

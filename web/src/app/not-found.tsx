import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="py-24">
      <h1 className="text-3xl font-semibold tracking-tight">This page isn&rsquo;t here</h1>
      <p className="mt-2 text-muted-foreground">The project may have come off the list.</p>
      <Button asChild className="mt-6">
        <Link href="/browse">Browse projects</Link>
      </Button>
    </div>
  );
}

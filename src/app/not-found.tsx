import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="wrap flex flex-1 flex-col justify-center py-16">
      <p className="kicker">404</p>
      <h1 className="mt-3 display">This page is not on the board.</h1>
      <p className="lede mt-3">The URL does not match a published IsWhatIs page.</p>
      <p className="mt-6">
        <Button asChild>
          <Link href="/">Back to the matcher</Link>
        </Button>
      </p>
    </main>
  );
}

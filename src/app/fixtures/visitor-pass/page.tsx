import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import "@/app/home.css";
import { ScrollAssembly } from "@/components/parts/scroll-assembly";
import { GuestPassSlot } from "@/components/site/guest-pass-slot";
import { SayHello } from "@/components/site/say-hello";
import { counted } from "@/components/site/visitor-number";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Say hello as it ends the homepage, with any visitor's number on the pass (`?v=1&visitor=1204`) or with none
 * (`?v=1&visitor=none`), and the page's own scroll. Like the other fixtures it exists only with BOARD_FIXTURES=1.
 */
export default async function VisitorPassFixture({ searchParams }: { searchParams: Promise<{ visitor?: string }> }) {
  await connection();
  if (process.env.BOARD_FIXTURES !== "1") notFound();
  return (
    <div data-site data-home="">
      <main id="main-content" tabIndex={-1}>
        <div style={{ height: "500vh" }} />
        <SayHello pass={<GuestPassSlot visitor={counted(Number((await searchParams).visitor))} />} />
      </main>
      <ScrollAssembly />
    </div>
  );
}

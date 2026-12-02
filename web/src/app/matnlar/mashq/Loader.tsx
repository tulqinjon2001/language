"use client";

import { useSearchParams } from "next/navigation";
import { FileQuestion, Wand2 } from "lucide-react";
import { Button, Card, Skeleton } from "@/components/ui";
import { useProgress } from "@/lib/progress";
import Practice from "./Practice";

export default function Loader() {
  const id = useSearchParams().get("id") ?? "";
  const p = useProgress();
  if (!p) return <Skeleton />;

  const text = p.genTexts[id];
  if (!text) {
    return (
      <Card className="mx-auto max-w-lg py-12 text-center">
        <FileQuestion className="mx-auto size-10 text-subtle" />
        <p className="mt-4 font-display text-xl font-bold">Matn topilmadi</p>
        <p className="mt-1 text-sm text-muted">U o&apos;chirilgan yoki boshqa qurilmada yaratilgan bo&apos;lishi mumkin.</p>
        <Button href="/matnlar" className="mt-6" icon={<Wand2 className="size-4" />}>
          Yangi matn yaratish
        </Button>
      </Card>
    );
  }
  return <Practice key={id} text={text} p={p} />;
}

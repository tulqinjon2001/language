import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { ADJ_BY_ID, ADJECTIVES, NOUN_BY_ID, NOUNS } from "@/lib/cases";
import WordDetail from "./WordDetail";

export function generateStaticParams() {
  return [...NOUNS, ...ADJECTIVES].map((x) => ({ id: x.id }));
}

export default function Page(props: PageProps<"/kelishiklar/[id]">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <WithWord params={props.params} />
    </Suspense>
  );
}

async function WithWord({ params }: { params: PageProps<"/kelishiklar/[id]">["params"] }) {
  const { id } = await params;
  if (!NOUN_BY_ID[id] && !ADJ_BY_ID[id]) notFound();
  return <WordDetail key={id} id={id} />;
}

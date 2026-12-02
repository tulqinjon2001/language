import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { VERB_BY_ID, VERBS } from "@/lib/verbs";
import VerbDetail from "./VerbDetail";

export function generateStaticParams() {
  return VERBS.map((v) => ({ id: v.id }));
}

export default function Page(props: PageProps<"/fellar/[id]">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <WithVerb params={props.params} />
    </Suspense>
  );
}

async function WithVerb({ params }: { params: PageProps<"/fellar/[id]">["params"] }) {
  const { id } = await params;
  if (!VERB_BY_ID[id]) notFound();
  return <VerbDetail key={id} id={id} />;
}

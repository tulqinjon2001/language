import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import Review from "./Review";

export default function Page(props: PageProps<"/takrorlash">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <WithTopic searchParams={props.searchParams} />
    </Suspense>
  );
}

async function WithTopic({ searchParams }: { searchParams: PageProps<"/takrorlash">["searchParams"] }) {
  const sp = await searchParams;
  const topic = typeof sp.mavzu === "string" ? sp.mavzu : undefined;
  return <Review topic={topic} />;
}

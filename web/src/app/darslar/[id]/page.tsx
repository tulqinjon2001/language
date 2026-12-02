import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { LESSON_BY_ID, LESSONS } from "@/lib/lessons";
import LessonPlayer from "./LessonPlayer";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ id: l.id }));
}

export default function Page(props: PageProps<"/darslar/[id]">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <WithLesson params={props.params} />
    </Suspense>
  );
}

async function WithLesson({ params }: { params: PageProps<"/darslar/[id]">["params"] }) {
  const { id } = await params;
  if (!LESSON_BY_ID[id]) notFound();
  return <LessonPlayer key={id} id={id} />;
}

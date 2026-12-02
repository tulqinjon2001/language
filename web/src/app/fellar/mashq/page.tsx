import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import Drill from "./Drill";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Drill />
    </Suspense>
  );
}

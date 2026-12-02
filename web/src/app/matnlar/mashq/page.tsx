import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import Loader from "./Loader";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Loader />
    </Suspense>
  );
}

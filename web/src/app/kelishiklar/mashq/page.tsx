import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import CaseDrill from "./CaseDrill";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <CaseDrill />
    </Suspense>
  );
}

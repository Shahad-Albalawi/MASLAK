import { Suspense } from "react";
import { AccountPage } from "./account-page";

export const metadata = { title: "حسابي — مسلك" };

export default function Page() {
  return <Suspense><AccountPage /></Suspense>;
}

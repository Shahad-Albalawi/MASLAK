import { notFound } from "next/navigation";
import { Validator } from "./validator";

// Development-only page: checks that every practical task is solvable and that
// the starter code alone does not pass. Hidden in production builds.
export default function ValidatePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Validator />;
}

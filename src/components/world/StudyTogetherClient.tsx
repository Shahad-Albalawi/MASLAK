"use client";
// The room reads the saved name from this browser and talks to other browsers, so it renders only on the client.
import dynamic from "next/dynamic";

const StudyTogether = dynamic(() => import("./StudyTogether"), { ssr: false });
export default StudyTogether;

"use client";

import dynamic from "next/dynamic";

const IncidentMap = dynamic(
  () => import("./IncidentMap"),
  {
    ssr: false,
  }
);

export default IncidentMap;
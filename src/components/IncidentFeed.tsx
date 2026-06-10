"use client";

import { useEffect, useState } from "react";

import IncidentCard from "./IncidentCard";

import { subscribeToIncidents } from "@/firebase/firestore";

import { Incident } from "@/types/incident";

import {
  doc,
  updateDoc,
  increment,
  getDoc,
} from "firebase/firestore";

export default function IncidentFeed() {

  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {

    const unsubscribe = subscribeToIncidents(
      (liveIncidents) => {
        setIncidents(liveIncidents);
      }
    );

    return () => unsubscribe();

  }, []);

  return (
    <section className="px-6 pb-24 max-w-7xl mx-auto">

      <div className="flex items-center justify-between mb-10">

        <h2 className="text-4xl font-bold">
          Live Incident Feed
        </h2>

        <button className="text-red-400 hover:text-red-300 transition">
          Live Updates ●
        </button>

      </div>

      <div className="grid md:grid-cols-3 gap-6">

        {incidents.map((incident) => (

          <IncidentCard
  key={incident.id}
  id={incident.id}
  title={incident.title}
  location={incident.location}
  threatLevel={incident.threatLevel}
  incidentType={incident.incidentType}
  verificationStatus={incident.verificationStatus}
  reportsCount={incident.reportsCount}
/>
        ))}

      </div>

    </section>
  );
}


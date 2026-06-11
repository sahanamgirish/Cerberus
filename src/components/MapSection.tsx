"use client";

import { useEffect, useState } from "react";

import { Incident } from "@/types/incident";

import { subscribeToIncidents } from "@/firebase/firestore";

import IncidentMap from "./ClientOnlyMap";

export default function MapSection() {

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
       <section className="scroll-mt-24 px-4 sm:px-6 lg:px-10 py-10">
            <div id="live-map" className="flex items-center justify-between mb-10">
                <div>

                    <p className="text-red-400 uppercase tracking-widest text-sm mb-3">
                        Realtime Monitoring
                    </p>

                    <h2 className="text-4xl sm:text-5xl font-bold">
                        Live Incident Map
                    </h2>

                </div>

                <div className="text-green-400 text-sm animate-pulse pr-2">
                    ● LIVE
                </div>

            </div>

            <IncidentMap incidents={incidents} />

        </section>
    );
}
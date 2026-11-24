import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp,
  limit,
} from "firebase/firestore";
import { db } from "@/firebase/firestore";
import { Incident, IncidentSource } from "@/types/incident";
import { calculateConfidence, determineVerificationStatus } from "./confidenceEngine";

/**
 * Calculates Haversine distance in kilometers between two GPS coordinates.
 */
export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Parses timestamp value from Firestore timestamp or string or date into unix epoch ms.
 */
function getTimestampMs(val: unknown): number {
  if (!val) return Date.now();
  if (
    typeof val === "object" &&
    val !== null &&
    "toDate" in val &&
    typeof (val as { toDate: () => Date }).toDate === "function"
  ) {
    return (val as { toDate: () => Date }).toDate().getTime();
  }
  if (val instanceof Date) return val.getTime();
  if (typeof val === "string" || typeof val === "number") {
    const t = new Date(val).getTime();
    return isNaN(t) ? Date.now() : t;
  }
  return Date.now();
}

/**
 * Checks whether an article with the same URL or provider article ID has already been ingested.
 * Prevents duplicate ingestion of the exact same article.
 */
export async function isArticleAlreadyIngested(
  articleUrl?: string,
  providerArticleId?: string
): Promise<boolean> {
  if (!articleUrl && !providerArticleId) return false;

  try {
    if (articleUrl) {
      const qUrl = query(
        collection(db, "incidentSources"),
        where("articleUrl", "==", articleUrl),
        limit(1)
      );
      const snapUrl = await getDocs(qUrl);
      if (!snapUrl.empty) return true;
    }

    if (providerArticleId) {
      const qId = query(
        collection(db, "incidentSources"),
        where("providerArticleId", "==", providerArticleId),
        limit(1)
      );
      const snapId = await getDocs(qId);
      if (!snapId.empty) return true;
    }

    return false;
  } catch (err) {
    console.error("Duplicate article lookup error:", err);
    return false;
  }
}

/**
 * Determines whether an incoming incident matches an existing incident entity
 * based on category, spatial proximity (<= 2.5 km), and temporal proximity (<= 24 hours).
 */
export async function findMatchingClusterIncident(
  category: string,
  lat: number | null,
  lng: number | null,
  occurrenceTime?: string
): Promise<Incident | null> {
  if (!lat || !lng) return null;

  try {
    const q = query(
      collection(db, "incidents"),
      where("incidentType", "==", category)
    );
    const snap = await getDocs(q);
    const incomingTimeMs = occurrenceTime ? getTimestampMs(occurrenceTime) : Date.now();

    for (const docSnap of snap.docs) {
      const data = docSnap.data() as Incident;
      if (data.latitude && data.longitude) {
        const dist = haversineDistanceKm(lat, lng, data.latitude, data.longitude);
        if (dist <= 2.5) {
          // Spatial match <= 2.5km. Now verify temporal proximity <= 24 hours
          const existingTimeMs = getTimestampMs(data.incidentDate || data.createdAt);
          const diffHours = Math.abs(incomingTimeMs - existingTimeMs) / (1000 * 60 * 60);

          if (diffHours <= 24) {
            return { ...data, id: docSnap.id };
          }
        }
      }
    }

    return null;
  } catch (err) {
    console.error("Clustering lookup error:", err);
    return null;
  }
}

/**
 * Attaches an incoming source to an existing incident cluster,
 * or creates a new unified incident if no cluster exists.
 *
 * Guarantees:
 * 1. Community reports are never overwritten by incoming news.
 * 2. Multiple legitimate sources for one real-world event are preserved.
 * 3. Syndicated wire reports (PTI, ANI, identical wire titles) do not falsely inflate corroboration.
 */
export async function clusterOrAddSource(
  incidentData: Partial<Incident>,
  sourceData: Partial<IncidentSource>
): Promise<{ incidentId: string; clustered: boolean; isDuplicate?: boolean }> {
  // 1. Guard against duplicate ingestion
  if (sourceData.articleUrl || sourceData.providerArticleId) {
    const alreadyExists = await isArticleAlreadyIngested(
      sourceData.articleUrl,
      sourceData.providerArticleId
    );
    if (alreadyExists) {
      return { incidentId: "", clustered: false, isDuplicate: true };
    }
  }

  // 2. Search for existing spatial-temporal cluster
  const existingIncident = await findMatchingClusterIncident(
    incidentData.incidentType || "Other",
    incidentData.latitude ?? null,
    incidentData.longitude ?? null,
    incidentData.incidentDate
  );

  if (existingIncident) {
    // Cluster into existing incident
    const incidentRef = doc(db, "incidents", existingIncident.id);

    // Retrieve existing sources to detect wire syndication & count distinct publishers
    const sourcesQuery = query(
      collection(db, "incidentSources"),
      where("incidentId", "==", existingIncident.id)
    );
    const existingSourcesSnap = await getDocs(sourcesQuery);
    const existingSources = existingSourcesSnap.docs.map((d) => d.data() as IncidentSource);

    // Check if this incoming source is a syndicated copy (e.g. wire copy or same publisher)
    const incomingPublisher = (sourceData.publisherName || "").trim().toLowerCase();
    const incomingHeadline = (sourceData.headline || "").trim().toLowerCase();

    const isSyndicatedOrSamePublisher = existingSources.some((s) => {
      const pubMatch = (s.publisherName || "").trim().toLowerCase() === incomingPublisher;
      const headlineMatch = (s.headline || "").trim().toLowerCase() === incomingHeadline;
      return pubMatch || headlineMatch;
    });

    const isSyndicated = Boolean(sourceData.isSyndicated || isSyndicatedOrSamePublisher);

    // Save supporting source in incidentSources collection
    await addDoc(collection(db, "incidentSources"), {
      ...sourceData,
      incidentId: existingIncident.id,
      isSyndicated,
      publishedAt: sourceData.publishedAt || new Date().toISOString(),
      fetchedAt: new Date().toISOString(),
    });

    // Count distinct publishers (excluding duplicate syndicated wire copies)
    const publisherSet = new Set<string>();
    if (existingIncident.publisherName) {
      publisherSet.add(existingIncident.publisherName.trim().toLowerCase());
    }
    existingSources.forEach((s) => {
      if (s.publisherName && !s.isSyndicated) {
        publisherSet.add(s.publisherName.trim().toLowerCase());
      }
    });
    if (!isSyndicated && incomingPublisher) {
      publisherSet.add(incomingPublisher);
    }

    const distinctPublishersCount = Math.max(1, publisherSet.size);
    const newSourcesCount = (existingIncident.sourcesCount || 1) + 1;

    // Preserve community primary identity if this was a community report
    const primarySourceType = existingIncident.primarySourceType || "community";

    // Re-evaluate confidence with corroboration
    const updatedConfidence = calculateConfidence({
      primarySourceType,
      distinctPublishersCount,
      sourcesCount: newSourcesCount,
      locationPrecision: existingIncident.locationPrecision,
      hasCoordinates: Boolean(existingIncident.latitude && existingIncident.longitude),
      publishedOrReportedAt: existingIncident.createdAt,
      distinctUserVerificationsCount: existingIncident.reportsCount || 1,
    });

    const updatedStatus = determineVerificationStatus({
      primarySourceType,
      distinctPublishersCount,
      distinctUserVerificationsCount: existingIncident.reportsCount || 1,
    });

    // Update incident: do NOT overwrite title or description if it's community-reported
    await updateDoc(incidentRef, {
      sourcesCount: newSourcesCount,
      isClustered: true,
      confidenceScore: updatedConfidence,
      verificationStatus: updatedStatus,
      updatedAt: serverTimestamp(),
    });

    return { incidentId: existingIncident.id, clustered: true };
  } else {
    // No matching cluster: create new unified incident
    const { createIncident } = await import("@/firebase/firestore");
    const newId = await createIncident(incidentData);

    // Store initial source record
    if (sourceData.headline || sourceData.articleUrl) {
      await addDoc(collection(db, "incidentSources"), {
        ...sourceData,
        incidentId: newId,
        publishedAt: sourceData.publishedAt || new Date().toISOString(),
        fetchedAt: new Date().toISOString(),
      });
    }

    return { incidentId: newId, clustered: false };
  }
}

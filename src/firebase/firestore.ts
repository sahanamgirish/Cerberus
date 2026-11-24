import {
  getFirestore,
  collection,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  where,
  getDocs,
} from "firebase/firestore";
import { app } from "./config";
import { Incident, IncidentSource } from "@/types/incident";
import { calculateSeverity } from "@/lib/severityEngine";
import { calculateConfidence, determineVerificationStatus } from "@/lib/confidenceEngine";

export const db = getFirestore(app);

/**
 * Creates a new incident in Firestore with explainable severity and confidence scores.
 */
export const createIncident = async (incidentData: Partial<Incident>): Promise<string> => {
  try {
    const severityScore = calculateSeverity({
      incidentType: incidentData.incidentType || "Other",
      hasInjuries: incidentData.injured,
      occurrenceTime: incidentData.incidentDate || new Date().toISOString(),
      location: incidentData.location,
      description: incidentData.description,
    });

    const confidenceScore = calculateConfidence({
      primarySourceType: incidentData.primarySourceType || "community",
      locationPrecision: incidentData.locationPrecision || "LOCALITY",
      hasCoordinates: Boolean(incidentData.latitude && incidentData.longitude),
      publishedOrReportedAt: incidentData.incidentDate || new Date().toISOString(),
      distinctUserVerificationsCount: 1,
    });

    const verificationStatus = incidentData.verificationStatus || determineVerificationStatus({
      primarySourceType: incidentData.primarySourceType || "community",
      distinctUserVerificationsCount: 1,
    });

    const docRef = await addDoc(collection(db, "incidents"), {
      ...incidentData,
      threatLevel: severityScore.level,
      severityScore,
      confidenceScore,
      verificationStatus,
      primarySourceType: incidentData.primarySourceType || "community",
      reportsCount: incidentData.reportsCount || 1,
      sourcesCount: incidentData.sourcesCount || 1,
      verifiedByUserIds: incidentData.verifiedByUserIds || [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // If an initial community report was created, store its provenance in incidentSources.
    // (News sources are stored directly with full publisher metadata in clusterOrAddSource)
    if (incidentData.primarySourceType === "community" || !incidentData.primarySourceType) {
      await addDoc(collection(db, "incidentSources"), {
        incidentId: docRef.id,
        sourceType: "community",
        headline: incidentData.title,
        summary: incidentData.description || "",
        submittedBy: incidentData.anonymous ? "Anonymous Reporter" : "Community User",
        isAnonymous: Boolean(incidentData.anonymous),
        publishedAt: incidentData.incidentDate || new Date().toISOString(),
        fetchedAt: new Date().toISOString(),
        mediaUrls: incidentData.mediaUrls || [],
      });
    }

    return docRef.id;
  } catch (error) {
    console.error("Error creating incident:", error);
    throw error;
  }
};

/**
 * Subscribes in real-time to active incidents ordered by creation time.
 */
export const subscribeToIncidents = (
  callback: (incidents: Incident[]) => void
) => {
  const q = query(
    collection(db, "incidents"),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const incidents: Incident[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<Incident, "id">),
      }));
      callback(incidents);
    },
    (error) => {
      console.error("Firestore onSnapshot error:", error);
    }
  );
};

/**
 * Retrieves a single incident by ID.
 */
export const getIncidentById = async (incidentId: string): Promise<Incident | null> => {
  try {
    const docRef = doc(db, "incidents", incidentId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return {
      id: snap.id,
      ...(snap.data() as Omit<Incident, "id">),
    };
  } catch (error) {
    console.error("Error fetching incident:", error);
    return null;
  }
};

/**
 * Retrieves all supporting sources for a given incident.
 */
export const getIncidentSources = async (incidentId: string): Promise<IncidentSource[]> => {
  try {
    const q = query(
      collection(db, "incidentSources"),
      where("incidentId", "==", incidentId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<IncidentSource, "id">),
    }));
  } catch (error) {
    console.error("Error fetching incident sources:", error);
    return [];
  }
};

/**
 * Verifies an incident with duplicate-voting protection.
 * Returns true if vote succeeded, false if already verified by this user.
 */
export const verifyIncident = async (
  incidentId: string,
  userId?: string
): Promise<{ success: boolean; alreadyVerified?: boolean }> => {
  try {
    const incidentRef = doc(db, "incidents", incidentId);
    const snapshot = await getDoc(incidentRef);

    if (!snapshot.exists()) {
      return { success: false };
    }

    const data = snapshot.data() as Incident;
    const currentVoters = data.verifiedByUserIds || [];

    // Duplicate check: if user already voted, prevent duplicate vote
    if (userId && currentVoters.includes(userId)) {
      return { success: false, alreadyVerified: true };
    }

    const newVoters = userId ? [...currentVoters, userId] : currentVoters;
    const newReportsCount = (data.reportsCount || 1) + 1;

    // Confidence re-evaluation (distinct confirmations improve confidence, NOT severity)
    const confidenceScore = calculateConfidence({
      primarySourceType: data.primarySourceType || "community",
      locationPrecision: data.locationPrecision,
      hasCoordinates: Boolean(data.latitude && data.longitude),
      publishedOrReportedAt: data.incidentDate || data.createdAt,
      distinctUserVerificationsCount: newVoters.length || newReportsCount,
      sourcesCount: data.sourcesCount || 1,
    });

    const updatedVerificationStatus = determineVerificationStatus({
      primarySourceType: data.primarySourceType || "community",
      distinctUserVerificationsCount: newVoters.length || newReportsCount,
    });

    await updateDoc(incidentRef, {
      reportsCount: newReportsCount,
      verifiedByUserIds: userId ? arrayUnion(userId) : currentVoters,
      confidenceScore,
      verificationStatus: updatedVerificationStatus,
      updatedAt: serverTimestamp(),
    });

    return { success: true };
  } catch (error) {
    console.error("Verification failed:", error);
    return { success: false };
  }
};
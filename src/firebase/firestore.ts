import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import {
  doc,
  updateDoc,
  increment,
  getDoc,
} from "firebase/firestore";
import { getThreatLevel } from "@/lib/threatLevel";

import { Incident } from "@/types/incident";

import { app } from "./config";

import { locationCoordinates } from "@/lib/locationCoordinates";

const db = getFirestore(app);

export const createIncident = async (incidentData: any) => {
  try {
    await addDoc(collection(db, "incidents"), {
      ...incidentData,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error(error);
  }
};
export const subscribeToIncidents = (
  callback: (incidents: Incident[]) => void
) => {

  const q = query(
    collection(db, "incidents"),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(q, (snapshot) => {

    const incidents: Incident[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Incident, "id">),
    }));

    callback(incidents);

  });
};

export const verifyIncident = async (
  incidentId: string
) => {

  try {

    const incidentRef = doc(
      db,
      "incidents",
      incidentId
    );

    const snapshot = await getDoc(incidentRef);

    if (!snapshot.exists()) return;

    const data = snapshot.data();

    const newReportsCount =
      (data.reportsCount || 1) + 1;

    const updatedThreatLevel = getThreatLevel(
      data.incidentType,
      newReportsCount
    );

    await updateDoc(incidentRef, {
      reportsCount: increment(1),
      threatLevel: updatedThreatLevel,
      verificationStatus:
        newReportsCount >= 3
          ? "Verified"
          : "Unverified",
    });

  } catch (error) {

    console.error(
      "Verification failed:",
      error
    );

  }
};
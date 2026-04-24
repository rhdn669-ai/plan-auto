import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../config/firebase'

const COL = 'plans'

export async function listPlansByUser(uid) {
  const q = query(
    collection(db, COL),
    where('ownerUid', '==', uid),
    orderBy('updatedAt', 'desc'),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getPlan(id) {
  const ref = doc(db, COL, id)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

export async function createPlan(uid, data) {
  const ref = await addDoc(collection(db, COL), {
    ownerUid: uid,
    title: data.title || '제목 없음',
    input: data.input || {},
    sections: data.sections || {},
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export async function updatePlan(id, patch) {
  const ref = doc(db, COL, id)
  await updateDoc(ref, { ...patch, updatedAt: serverTimestamp() })
}

export async function deletePlan(id) {
  await deleteDoc(doc(db, COL, id))
}

import { collection, doc, getDocsFromServer, orderBy, query, runTransaction, serverTimestamp,
	type Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import { newNoteId } from './noteId';

export type Fields = { title: string; body: string };
export type Note = Fields & { id: string; updatedAt: Timestamp };

export async function listNotes(): Promise<Note[]> {
	const results = await getDocsFromServer(query(collection(db, 'notes'), orderBy('updatedAt', 'desc')));
	return results.docs.map((snap) => ({ ...snap.data(), id: snap.id }) as Note);
}

// Do not overwrite a newer revision or resurrect a deleted note.
export async function saveNote(fields: Fields | null, previous?: Note) {
	const ref = doc(db, 'notes', previous?.id ?? newNoteId());
	await runTransaction(db, async (tx) => {
		const current = await tx.get(ref);
		if (previous ? !current.exists() || !previous.updatedAt.isEqual(current.data().updatedAt) : current.exists()) {
			throw new Error('conflict');
		}
		if (fields) tx.set(ref, { ...fields, updatedAt: serverTimestamp() });
		else tx.delete(ref);
	});
	return ref.id;
}

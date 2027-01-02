import { collection, doc, documentId, endAt, getDocsFromServer, limit, orderBy, query,
	runTransaction, serverTimestamp, startAt,
	type Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import { newNoteId, shortIdLength, shortNoteIds, validNotePrefix } from './noteId';

export type Fields = { title: string; body: string };
export type Note = Fields & { id: string; updatedAt: Timestamp };

export type LinkedNote = Note & { shortId: string };

export async function listNotes(): Promise<LinkedNote[]> {
	const results = await getDocsFromServer(query(collection(db, 'notes'), orderBy('updatedAt', 'desc')));
	const links = shortNoteIds(results.docs.map((snap) => snap.id));
	return results.docs.map((snap) => ({
		...snap.data(), id: snap.id, shortId: links.get(snap.id)!
	}) as LinkedNote);
}

// For long links include siblings sharing the default prefix so sharing can
// shorten the URL. For a shorter prefix two hits already prove ambiguity.
async function candidates(prefix: string) {
	const start = prefix.slice(0, shortIdLength);
	const range = query(collection(db, 'notes'), orderBy(documentId()),
		startAt(start), endAt(start.padEnd(40, 'f')));
	const result = await getDocsFromServer(prefix.length <= shortIdLength ? query(range, limit(2)) : range);
	return result.docs;
}

export async function resolveNote(value: string): Promise<LinkedNote | 'ambiguous' | undefined> {
	if (!validNotePrefix(value)) return;
	const prefix = value.toLowerCase();
	const docs = await candidates(prefix);
	const matches = docs.filter((snap) => snap.id.startsWith(prefix));
	if (matches.length > 1) return 'ambiguous';
	const snap = matches[0];
	if (!snap) return;
	const links = shortNoteIds(docs.map((item) => item.id));
	return { ...snap.data(), id: snap.id, shortId: links.get(snap.id)! } as LinkedNote;
}

// Do not overwrite a newer revision or resurrect a deleted note.
export async function saveNote(fields: Fields | null, previous?: Note) {
	const ref = doc(db, 'notes', previous?.id ?? newNoteId());
	// Resolve the new link before committing so a failed read cannot lead to a duplicate save.
	const shortId = previous ? undefined : shortNoteIds([
		ref.id, ...(await candidates(ref.id)).map((snap) => snap.id)
	]).get(ref.id);
	await runTransaction(db, async (tx) => {
		const current = await tx.get(ref);
		if (previous ? !current.exists() || !previous.updatedAt.isEqual(current.data().updatedAt) : current.exists()) {
			throw new Error('conflict');
		}
		if (fields) tx.set(ref, { ...fields, updatedAt: serverTimestamp() });
		else tx.delete(ref);
	});
	return shortId ?? ref.id;
}

import { NoteList } from "@/app/admin/_components/NoteList";
import { requireAdminPage } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

const NotesPage = async () => {
    await requireAdminPage();
    const [ notes, passages ] = await Promise.all([ prisma.note.findMany({ orderBy: { createdAt: "asc" }}), prisma.chunk.count() ]);
    // Written here, once: a date formatted again in the browser could differ from the server's.
    const date = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });

    return <NoteList notes={ notes.map(({ content, id, title, updatedAt }) => ({ content, id, title, updatedAt: date.format(updatedAt) })) } passages={ passages } />;
};

export default NotesPage;

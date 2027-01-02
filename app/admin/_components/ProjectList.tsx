"use client";

import { closestCenter, DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";
import { useOptimistic, useTransition } from "react";
import { LuEye, LuEyeOff, LuGripVertical, LuPencil, LuPlus } from "react-icons/lu";
import { toast } from "sonner";

import { DeleteButton } from "@/app/admin/_components/fields";
import { IProjectFormDefaults, ProjectDialog } from "@/app/admin/_components/ProjectDialog";
import { deleteProject, reorderProjects, toggleProjectVisibility } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ProjectItem = ({ project }: { project: IProjectFormDefaults }) => {
    const { attributes, isDragging, listeners, setActivatorNodeRef, setNodeRef, transform, transition } = useSortable({ id: project.id });
    const [ pending, startTransition ] = useTransition();
    const title = project.title_fr || "(sans titre)";

    const toggle = () => startTransition(async () => {
        await toggleProjectVisibility(project.id);
        toast.success(project.visible ? `« ${ title } » est masqué.` : `« ${ title } » est visible.`);
    });

    return (
        <li
            className={ cn("flex flex-wrap items-center gap-3 bg-card p-3 border rounded-lg", isDragging && "relative z-10 bg-popover shadow-lg") }
            ref={ setNodeRef }
            style={{ transform: CSS.Translate.toString(transform), transition }}
        >
            {/* Only the handle drags: the rest of the row stays clickable, and the page still scrolls under a finger. */}
            <button
                aria-label={ `Déplacer ${ title }` }
                className="opacity-60 hover:opacity-100 touch-none cursor-grab active:cursor-grabbing"
                ref={ setActivatorNodeRef }
                type="button"
                { ...attributes }
                { ...listeners }
            >
                <LuGripVertical className="size-5" />
            </button>
            <div className="relative bg-primary/10 rounded w-24 aspect-[2.2/1] overflow-hidden shrink-0">
                {project.image && <Image alt="" className="object-cover" fill sizes="96px" src={ project.image } />}
            </div>
            <div className="flex-1 min-w-32">
                <p className={ cn("font-medium truncate", !project.visible && "opacity-60") }>{title}</p>
                <p className="opacity-60 text-xs truncate">{project.technologies.join(" · ")}</p>
            </div>
            <div className="flex items-center gap-1 ml-auto">
                <Button className="w-28" disabled={ pending } onClick={ toggle } size="sm" title={ project.visible ? "Masquer du site" : "Afficher sur le site" } variant="outline">
                    {project.visible ? <LuEye /> : <LuEyeOff />}
                    {project.visible ? "Visible" : "Masqué"}
                </Button>
                <ProjectDialog project={ project }>
                    <Button aria-label={ `Modifier ${ title }` } size="icon" title="Modifier" variant="ghost">
                        <LuPencil />
                    </Button>
                </ProjectDialog>
                <DeleteButton name={ title } onDelete={ () => deleteProject(project.id) } />
            </div>
        </li>
    );
};

export const ProjectList = ({ projects }: { projects: IProjectFormDefaults[] }) => {
    // The dropped order shows at once, while the server saves it.
    const [ ordered, setOrdered ] = useOptimistic(projects);
    const [ , startTransition ] = useTransition();
    const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

    const drop = ({ active, over }: DragEndEvent) => {
        if (!over || active.id === over.id) return;

        const position = (id: number | string) => ordered.findIndex(project => project.id === id);
        const next = arrayMove(ordered, position(active.id), position(over.id));
        startTransition(async () => {
            setOrdered(next);
            await reorderProjects(next.map(project => project.id));
            toast.success("Ordre enregistré.");
        });
    };

    return (
        <>
            <div className="flex flex-wrap justify-between items-end gap-4">
                <div>
                    <h1 className="font-semibold text-2xl">Projets</h1>
                    <p className="opacity-70 text-sm">{projects.length} projets. Glissez une ligne par sa poignée pour changer l&apos;ordre du site.</p>
                </div>
                <ProjectDialog>
                    <Button><LuPlus />Nouveau projet</Button>
                </ProjectDialog>
            </div>
            {projects.length === 0 && <p className="p-8 border border-dashed rounded-lg text-center">Aucun projet pour le moment.</p>}
            {/* A fixed id: the one the library would make differs between the server and the browser. */}
            <DndContext collisionDetection={ closestCenter } id="projects" onDragEnd={ drop } sensors={ sensors }>
                <SortableContext items={ ordered } strategy={ verticalListSortingStrategy }>
                    <ul className="space-y-3">
                        {ordered.map(project => <ProjectItem key={ project.id } project={ project } />)}
                    </ul>
                </SortableContext>
            </DndContext>
        </>
    );
};

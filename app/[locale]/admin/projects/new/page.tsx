import { ProjectForm } from "@/app/admin/_components/ProjectForm";

const NewProjectPage = () => (
    <section className="space-y-5">
        <h1 className="font-semibold text-xl">Nouveau projet</h1>
        <ProjectForm
            defaults={{
                description_en: "",
                description_fr: "",
                id: "",
                image: "",
                livePreviewLink: "",
                sourceCodeLink: "",
                technologies: [],
                title_en: "",
                title_fr: "",
                visible: true,
            }}
        />
    </section>
);

export default NewProjectPage;

"use client";
import { saveAboutAction } from "@/app/admin/_actions/content";
import ImageField from "@/components/admin/ImageField";
import { Area, Card, ListEditor, SaveBar, Select, Text, useAction, useDraft } from "@/components/admin/ui";

const ICONS = [
  { value: "fas fa-fire-alt", label: "🔥 Flame" },
  { value: "fas fa-video", label: "🎥 Video" },
  { value: "fas fa-star", label: "⭐ Star" },
  { value: "fas fa-award", label: "🏅 Award" },
  { value: "fas fa-heart", label: "❤️ Heart" },
  { value: "fas fa-leaf", label: "🌿 Leaf" },
  { value: "fas fa-utensils", label: "🍴 Cutlery" },
  { value: "fas fa-users", label: "👥 People" },
];

export default function AboutEditor({ about }) {
  const { run, pending, toast } = useAction();
  const { draft: d, set, dirty, markSaved, reset } = useDraft({
    ...about,
    story: (about.story || []).join("\n\n"),
    highlights: about.highlights || [],
  });

  const save = () =>
    run(() => saveAboutAction({ ...d, story: d.story.split(/\n\s*\n/) }), "About page published", { onOk: markSaved });

  return (
    <div className="adm-stack">
      {toast}
      <div className="adm-grid-2" style={{ alignItems: "start" }}>
        <Card title="The chef" sub="The portrait beside the story">
          <div className="adm-stack" style={{ gap: 14 }}>
            <ImageField
              label="Photo"
              value={d.chefImage}
              onChange={(v) => set("chefImage", v)}
              large
              hint="A cut-out photo (transparent background) looks best on the green arch."
            />
            <Text label="Name" value={d.chefName} onChange={(v) => set("chefName", v)} placeholder="Chef Komla" />
            <Text label="Title line" value={d.chefTitle} onChange={(v) => set("chefTitle", v)} placeholder="Founder & head chef · 20+ years at the stove" />
            <Text label="Quote on the photo" value={d.quote} onChange={(v) => set("quote", v)} placeholder="Every pot tells a story of home." />
          </div>
        </Card>

        <Card title="Our Story" sub="The main text on the About page">
          <Area label="Story" hint="Leave a blank line between paragraphs." value={d.story} onChange={(v) => set("story", v)} rows={16} />
        </Card>
      </div>

      <Card title="Highlights" sub="Small cards under the story (up to 4)">
        <ListEditor
          items={d.highlights}
          onChange={(v) => set("highlights", v)}
          addLabel="Add highlight"
          max={4}
          make={() => ({ icon: "fas fa-star", title: "", text: "" })}
          render={(h, upd) => (
            <div className="adm-form-grid">
              <Text label="Title" value={h.title} onChange={(v) => upd({ ...h, title: v })} />
              <Select label="Icon" value={h.icon} onChange={(v) => upd({ ...h, icon: v })} options={ICONS} />
              <Text label="Text" value={h.text} onChange={(v) => upd({ ...h, text: v })} wide />
            </div>
          )}
        />
      </Card>

      <Card title="Our Mission" sub="The large quote in the green panel">
        <Area value={d.mission} onChange={(v) => set("mission", v)} rows={4} />
      </Card>
      <SaveBar dirty={dirty} pending={pending} onSave={save} onReset={reset} />
    </div>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink, Block, Cta, DetailHead, SplitRows, Steps } from "@/components/blocks";
import { Lock } from "@/components/icons";
import { Badge, Placeholder, SectionHead } from "@/components/ui";
import { comingSoon, draftProject, mailto, projectCopy, projects, type Project } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

// The draft template page exists only in `next dev`; production builds list real case studies only.
const all: Project[] = process.env.NODE_ENV === "development" ? [...projects, draftProject] : projects;
const find = (slug: string) => all.find((p) => p.slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => all.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  return { title: p.name, description: p.why, alternates: { canonical: `/work/${p.slug}` } };
}

const head = <SectionHead n="§05" name="Work" page="Project detail" />;

function Rows({ rows }: { rows: { label: string; text: string }[] }) {
  return rows.map((r) => (
    <div key={r.label} className="flex flex-col gap-2 border-t border-line py-5 lg:flex-row lg:gap-8">
      <p className="t-meta text-muted lg:w-40 lg:shrink-0 lg:pt-1">{r.label}</p>
      <p className="t-body">{r.text}</p>
    </div>
  ));
}

function ComingSoonTile({ label }: { label: string }) {
  return (
    <div className="flex flex-1 flex-col gap-4 border border-line p-6 lg:p-8">
      <p className="t-meta text-muted">{label}</p>
      <Badge meta={comingSoon.meta} />
      <p className="t-heading">{comingSoon.name}</p>
      <div className="flex items-center justify-between border-t border-line pt-4">
        <p className="t-meta text-muted">Not available yet</p>
        <Lock />
      </div>
    </div>
  );
}

export default async function ProjectPage({ params }: Props) {
  const p = find((await params).slug);
  if (!p) notFound();
  const [big, second, ...small] = p.screens;

  return (
    <>
      <DetailHead
        n="§05" name="Work" page="Project detail"
        back={<BackLink href="/#work">All work</BackLink>}
        crumb={`Work / ${p.name}`}
        kicker={<Badge meta={`${p.type} · ${p.year}`} />}
        title={p.name}
        lead={p.why}
        facts={[{ label: "Type", value: p.type }, { label: "Year", value: p.year }]}
      />

      <section>
        <div className="wrap pb-12 lg:pb-16">
          {head}
          <div className="pt-8 lg:pt-12">
            <Placeholder label={p.cover} className="aspect-video lg:aspect-[1312/720]" />
          </div>
        </div>
      </section>

      <Block head={head} title="" titleWide={false}>
        <SplitRows title="The brief.">
          <Rows rows={[{ label: "Problem", text: p.problem }, { label: "Goal", text: p.goal }]} />
        </SplitRows>
      </Block>

      <Block head={head} title="Process." sub={projectCopy.processIntro} tone="beige">
        <Steps steps={p.steps} withTime />
      </Block>

      <Block head={head} title="" titleWide={false}>
        <SplitRows title="The solution.">
          <Rows rows={p.solution} />
        </SplitRows>
      </Block>

      {/* shortcut: key screens are placeholders without lightbox; add the lightbox (focus trap, Esc) when real screens exist. */}
      <Block head={head} title="Key screens." sub={projectCopy.screensIntro}>
        <div className="grid gap-8 lg:grid-cols-3">
          {[big, second, ...small].map((s, i) => (
            <figure key={i} className={`flex flex-col gap-3 ${i === 0 ? "lg:col-span-2" : ""}`}>
              <Placeholder label={`[Screen · 0${i + 1} · Name]`} className={i < 2 ? "aspect-[4/3] lg:h-[486px] lg:aspect-auto" : "aspect-[4/3] lg:h-[312px] lg:aspect-auto"} />
              <figcaption className="t-meta">{s.name}</figcaption>
            </figure>
          ))}
        </div>
      </Block>

      <Block head={<SectionHead n="§05" name="Work" page="Project detail" tone="dark" />} title="" titleWide={false} tone="ink">
        <SplitRows title="What was learned." dark>
          {p.lessons.map((l, i) => (
            <div key={i} className="flex gap-8 border-t border-inverse-line py-6">
              <p className="t-meta w-16 shrink-0 pt-2 text-inverse-muted">0{i + 1}</p>
              <div className="flex flex-col gap-2">
                <h3 className="t-heading">{l.title}</h3>
                <p className="t-body text-inverse-muted">{l.text}</p>
              </div>
            </div>
          ))}
        </SplitRows>
      </Block>

      <Block head={head} title="" titleWide={false}>
        <div className="flex flex-col gap-4 md:flex-row lg:gap-8">
          <ComingSoonTile label="Previous project" />
          <ComingSoonTile label="Next project" />
        </div>
      </Block>

      <Cta
        head={<SectionHead n="§06" name="Contact" page="Project detail" tone="accent" />}
        title={projectCopy.ctaTitle}
        text={projectCopy.ctaText}
        href={mailto(`About ${p.name}`)}
      />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink, Block, Cover, Cta, DetailHead, SplitRows, Steps } from "@/components/blocks";
import { ComingSoonCard, SectionHead, ServiceTile } from "@/components/ui";
import { mailto, serviceCopy, services, workImages } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  return { title: s.name, description: s.lead, alternates: { canonical: `/services/${s.slug}` } };
}

const head = <SectionHead n="§03" name="Services" page="Service detail" />;

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();
  const subject = `${s.name} enquiry`;

  return (
    <>
      <DetailHead
        n="§03" name="Services" page="Service detail"
        back={<BackLink href="/#services">All services</BackLink>}
        crumb={`Services / ${s.name}`}
        kicker={<p className="t-meta">Service {s.number} of 03</p>}
        title={s.name}
        lead={s.lead}
        facts={[
          { label: "Timeline", value: serviceCopy.facts.timeline },
          { label: "Format", value: s.format },
          { label: "Price", value: serviceCopy.facts.price },
        ]}
      />

      <section>
        <div className="wrap pb-12 lg:pb-16">
          {head}
          <div className="pt-8 lg:pt-12">
            <Cover label={s.cover} className="aspect-[328/200] lg:aspect-[1312/560]" />
          </div>
        </div>
      </section>

      <Block head={head} title="What you get.">
        <ol>
          {s.deliverables.map((d, i) => (
            <li key={d.title} className="flex flex-col gap-2 border-t border-line py-6 lg:flex-row lg:gap-8">
              <span className="t-meta text-muted lg:w-24 lg:shrink-0"><span data-num>0{i + 1}</span></span>
              <h3 className="t-heading lg:w-[416px] lg:shrink-0">{d.title}</h3>
              <p className="t-body text-muted">{d.text}</p>
            </li>
          ))}
        </ol>
      </Block>

      <Block head={head} title="Problems this solves.">
        <ul>
          {s.problems.map((p) => (
            <li key={p} className="t-heading border-t border-line py-6">{p}</li>
          ))}
        </ul>
      </Block>

      <Block head={head} title="How it works." sub={serviceCopy.howIntro} tone="beige">
        <Steps steps={s.steps} />
      </Block>

      <Block head={head} title="Related concept work.">
        <div className="grid gap-8 md:grid-cols-2">
          {workImages.slice(0, 2).map((src) => <ComingSoonCard key={src} src={src} imageClass="aspect-video lg:aspect-[2/1]" />)}
        </div>
      </Block>

      <Block head={head} title="" titleWide={false}>
        <SplitRows title="Common questions.">
          {s.faq.map((f) => (
            <div key={f.q} className="flex flex-col gap-2 border-t border-line py-6">
              <h3 className="t-heading">{f.q}</h3>
              <p className="t-body text-muted">{f.a}</p>
            </div>
          ))}
        </SplitRows>
      </Block>

      <Block head={head} title="Other services." sub={serviceCopy.otherIntro}>
        <div className="grid gap-4 md:grid-cols-2 lg:gap-8">
          {services.filter((o) => o.slug !== s.slug).map((o) => <ServiceTile key={o.slug} s={o} />)}
        </div>
      </Block>

      <Cta
        head={<SectionHead n="§06" name="Contact" page="Service detail" tone="accent" />}
        title={serviceCopy.ctaTitle}
        text={serviceCopy.ctaText}
        href={mailto(subject)}
        note={`Subject line: ${subject}`}
      />
    </>
  );
}

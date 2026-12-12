import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { DribbbleGrid } from "@/components/DribbbleGrid";
import { ComingSoonCard, ExternalLink, Section, SectionHead, ServiceTile } from "@/components/ui";
import { home, mailto, services, site, steps, workImages } from "@/content/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${site.url}/#person`,
      name: site.owner,
      jobTitle: "Product Designer",
      email: `mailto:${site.email}`,
      url: site.url,
      sameAs: [site.linkedin, site.dribbble],
      worksFor: { "@id": `${site.url}/#studio` },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${site.url}/#studio`,
      name: site.name,
      url: site.url,
      email: site.email,
      description: site.description,
      founder: { "@id": `${site.url}/#person` },
      address: { "@type": "PostalAddress", addressLocality: "Bekasi", addressCountry: "ID" },
      areaServed: [
        { "@type": "City", name: "Bekasi" },
        { "@type": "City", name: "Jakarta" },
        { "@type": "Country", name: "Indonesia" },
      ],
      knowsAbout: services.map((s) => s.name),
      sameAs: [site.linkedin, site.dribbble],
    },
  ],
};

export default function Home() {
  const [first, ...rest] = services;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero />

      <Section id="about" className="bg-ink text-white">
        <SectionHead n="§02" name="About" page="Home" tone="dark" />
        <div className="pt-8 pb-10 lg:pt-16 lg:pb-24">
          <p data-reveal className="t-heading max-w-[1312px] lg:t-title">{home.about}</p>
        </div>
        <div className="flex flex-col gap-6 pb-8 lg:pb-12">
          <h2 className="t-meta text-inverse-muted">{home.howLabel}</h2>
          <p className="t-body text-inverse-muted">{home.howIntro}</p>
          <ol data-steps className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {steps.map((s, i) => (
              <li key={s.name} data-reveal style={{ "--i": i } as React.CSSProperties} className="relative flex flex-col gap-2 border-t border-inverse-line pt-4 lg:gap-3 lg:pt-6">
                <span data-fill aria-hidden="true" className="absolute inset-x-0 -top-px h-px origin-left bg-accent" />
                <span className="t-meta text-accent">Step 0{i + 1}</span>
                <h3 className="t-heading">{s.name}</h3>
                <p className="t-body">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section id="services">
        <SectionHead n="§03" name="Services" page="Home" />
        <div className="flex flex-col gap-4 py-8 lg:flex-row lg:gap-8 lg:pt-16 lg:pb-12">
          <div className="flex flex-col gap-4 lg:w-[416px] lg:shrink-0 lg:gap-6">
            <h2 className="t-title">{home.servicesTitle}</h2>
            <p className="t-body text-muted">{home.servicesIntro}</p>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-8">
            <ServiceTile s={first} wide />
            <div className="grid gap-4 md:grid-cols-2 lg:gap-8">
              {rest.map((s) => <ServiceTile key={s.slug} s={s} />)}
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHead n="§04" name="Why Evora" page="Home" />
        <div className="flex flex-col gap-4 py-8 lg:flex-row lg:gap-8 lg:pt-16 lg:pb-12">
          <div className="flex flex-col gap-4 lg:w-[416px] lg:shrink-0 lg:gap-6">
            <h2 className="t-title">{home.whyTitle}</h2>
            <p className="t-body text-muted">{home.whyIntro}</p>
          </div>
          <ul className="min-w-0 flex-1 border-b border-line">
            {home.why.map((w) => (
              <li key={w.title} className="flex flex-col gap-2 border-t border-line py-6 lg:flex-row lg:gap-8">
                <h3 className="t-heading lg:w-[300px] lg:shrink-0">{w.title}</h3>
                <p className="t-body text-muted">{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="work">
        <SectionHead n="§05" name="Work" page="Home" />
        <div className="flex flex-col gap-4 py-8 lg:gap-12 lg:pt-16 lg:pb-12">
          <h2 className="t-title text-center">{home.workTitle}</h2>
          <div className="grid gap-4 md:grid-cols-2 md:gap-8">
            {workImages.map((src) => (
              <div key={src} className="py-4 md:py-0">
                <ComingSoonCard src={src} />
              </div>
            ))}
          </div>
        </div>
      </Section>

      <section id="dribbble" className="overflow-hidden bg-beige pb-12 lg:pb-16">
        <div className="wrap">
          <SectionHead n="§06" name="Dribbble" page="Home" />
          <div className="flex items-center justify-between pt-8 pb-4 lg:pt-16 lg:pb-12">
            <h2 className="t-title">{home.dribbbleTitle}</h2>
            <span className="hidden lg:block"><ExternalLink href={site.dribbble}>{home.dribbbleLink}</ExternalLink></span>
          </div>
        </div>
        <div className="pb-8 lg:pb-12">
          <DribbbleGrid />
        </div>
        <div className="wrap flex justify-end lg:hidden">
          <ExternalLink href={site.dribbble}>{home.dribbbleLink}</ExternalLink>
        </div>
      </section>

      <Section id="contact" className="bg-accent text-ink">
        <SectionHead n="§07" name="Contact" page="Home" tone="accent" />
        <div className="flex flex-col gap-6 py-8 lg:flex-row lg:gap-8 lg:pt-16 lg:pb-24">
          <h2 className="t-display-sm lg:t-display-xl lg:flex-1">{home.contactTitle}</h2>
          <div className="flex flex-col gap-6 lg:flex-1 lg:gap-8">
            <p className="t-body lg:max-w-[528px]">{home.contactIntro}</p>
            <ul>
              {[
                { label: "Email", value: site.email, href: mailto() },
                { label: "LinkedIn", value: site.owner, href: site.linkedin },
                { label: "Dribbble", value: site.owner, href: site.dribbble },
              ].map((c) => (
                <li key={c.label} className="flex flex-col gap-1 border-t border-medium py-4 lg:flex-row lg:items-center lg:gap-6 lg:py-6">
                  <span className="t-meta lg:w-[88px] lg:shrink-0">{c.label}</span>
                  <ExternalLink href={c.href} large onAccent>{c.value}</ExternalLink>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
}

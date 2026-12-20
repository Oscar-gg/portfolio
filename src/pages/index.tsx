import { Layout } from "~/components/Layout/Layout";
import { Home } from "~/components/Home";
import { About } from "~/components/About";
import { Experience } from "~/components/Experience";
import { Projects } from "~/components/Projects";
import { AdditionalExperience } from "~/components/AdditionalExperience";
import { Section } from "~/components/Layout/Section";
import { Contact } from "~/components/Contact";
import { ExperienceGraph } from "~/components/ExperienceGraph";

export default function HomePage() {
  return (
    <Layout>
      <Home />
      {/* Ids should match path specified in the Navbar */}
      {/* Keys must match index of path in route array passed to the layout */}
      <Section title="About" key="0" id="about">
        <About />
      </Section>
      <Section title="Experience" key="1" id="experience">
        <Experience />
      </Section>
      <Section title="Projects" key="2" id="projects">
        <Projects />
      </Section>
      <Section title="Additional Experience" key="3" id="additionalExperience">
        <AdditionalExperience />
        <ExperienceGraph />
      </Section>
      <Section title="Contact" key="4" id="contact">
        <Contact />
      </Section>
    </Layout>
  );
}

/**
 * The graph only runs in the browser, so load it here too: if Graph.json names an item that
 * doesn't exist, the build fails instead of the page.
 */
export const getStaticProps = async () => {
  await import("~/data/typed/graph");
  return { props: {} };
};

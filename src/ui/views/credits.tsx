import credits from '../../scene/art/credits.json';
import { sourceLabel } from '../format.ts';
import { Panel, SectionTitle } from '../primitives/index.ts';
import styles from './credits.module.css';

interface Work {
  readonly authors: string;
  readonly changes: string;
  readonly licences: readonly string[];
  readonly sources: readonly string[];
  readonly title: string;
}

const LICENCE_LINKS: Readonly<Record<string, string>> = credits.licences;

const SECTIONS: readonly { title: string; works: readonly Work[] }[] = [
  { title: 'Scenery packs', works: credits.packs },
  { title: 'Parts of the packs', works: credits.parts },
  { title: 'Characters', works: credits.characters },
];

/** A new tab, because leaving the page would restart the guild. */
function Link({ href, label }: { readonly href: string; readonly label: string }) {
  return <a href={href} rel="noopener noreferrer" target="_blank">{label}</a>;
}

function WorkEntry({ work }: { readonly work: Work }) {
  return (
    <li class={styles.work}>
      <h5 class={styles.title}>{work.title}</h5>
      <p>{work.authors}</p>
      <p class={styles.changes}>{work.changes}</p>
      <dl class={styles.links}>
        <dt>{work.licences.length > 1 ? 'Licences' : 'Licence'}</dt>
        <dd>
          {work.licences.map(licence => <Link key={licence} href={LICENCE_LINKS[licence]!} label={licence} />)}
        </dd>
        <dt>{work.sources.length > 1 ? 'Sources' : 'Source'}</dt>
        <dd>
          {work.sources.map(source => <Link key={source} href={source} label={sourceLabel(source)} />)}
        </dd>
      </dl>
    </li>
  );
}

/** Whose art the game uses. Their licences require every line of it. */
export function CreditsView() {
  return (
    <Panel title="Credits">
      {SECTIONS.map(section => (
        <section key={section.title} class={styles.section}>
          <SectionTitle>{section.title}</SectionTitle>
          <ul class={styles.list}>
            {section.works.map((work, index) => <WorkEntry key={index} work={work} />)}
          </ul>
        </section>
      ))}
    </Panel>
  );
}

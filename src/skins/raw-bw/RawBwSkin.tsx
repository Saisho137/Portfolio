import Image from 'next/image';
import type { CSSProperties, FC } from 'react';

import { CopyEmail } from '@/components/CopyEmail';
import { CurrentYear } from '@/components/CurrentYear';
import { getProjectImage, SECTION_IDS } from '@/content';
import { getLanguageLinks, PAGES, pagePath } from '@/i18n/config';
import { formatPeriod, formatYearMonth } from '@/i18n/format';
import type { SkinProps } from '@/skins/types';

import { mono, sans } from './fonts';

import styles from './RawBwSkin.module.css';

/**
 * Default skin and canonical content: the only one rendered in the HTML.
 * Every element with `data-el` is drawn as a DevTools-like inspected box,
 * with the selector printed on its corner (decoration hidden from AT in CSS).
 */
/** At most 3 cards per row; exactly 4 go 2 × 2 instead of leaving one alone on the last row */
const projectColumns = (count: number) => (count === 4 ? 2 : 3);

const RawBwSkin: FC<SkinProps> = ({ profile, dict, lang }) => {
  const { name, role, summary, about, links, projects, experience, education } = profile;
  const { certifications, languages, skills } = profile;
  const t = dict.rawBw;
  // Prerendered: evaluated at build time, CurrentYear updates it in the browser
  const buildYear = new Date().getFullYear();

  return (
    <div className={`${styles.skin} ${mono.variable} ${sans.variable}`}>
      <header className={styles.bar} data-el='header.bar'>
        <nav className={styles.flat} data-el='nav' aria-label={dict.nav.primary}>
          <ul className={styles.nav}>
            {SECTION_IDS.map((id) => (
              <li key={id}>
                <a href={`#${id}`}>{dict.sections[id]}</a>
              </li>
            ))}
          </ul>
        </nav>
        <nav className={styles.flat} data-el='nav.lang' aria-label={dict.nav.language}>
          <ul className={styles.nav}>
            {getLanguageLinks(lang).map(({ locale, href, name: language, current }) => (
              <li key={locale}>
                <a
                  href={href}
                  hrefLang={locale}
                  lang={locale}
                  aria-current={current ? 'page' : undefined}
                >
                  {language}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id='main' className={styles.main} data-el='main'>
        <section id='about' className={styles.hero} data-el='section#about'>
          <h1 data-el='h1'>
            <span className={styles.bracket} aria-hidden='true'>
              &lt;
            </span>
            {name}
            <span className={styles.bracket} aria-hidden='true'>
              /&gt;
            </span>
            <span className={styles.caret} aria-hidden='true' />
          </h1>
          <div className={styles.heroRow}>
            <p className={`${styles.lede} ${styles.flat}`} data-el='p.lede'>
              <span className='visually-hidden'>{role}. </span>
              {summary}
            </p>
            <div className={styles.about}>
              {about.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>

        <section id='work' className={styles.work} data-el='section#work'>
          <h2>{t.work}</h2>
          <div
            className={styles.grid}
            style={{ '--cols': projectColumns(projects.length) } as CSSProperties}
          >
            {projects.map((project) => (
              <article key={project.name} className={styles.card} data-el='article.card'>
                {project.image ? (
                  <Image
                    className={styles.shot}
                    src={getProjectImage(project.image.id)}
                    alt={project.image.alt}
                    placeholder='blur'
                    sizes={`(width >= 62rem) ${projectColumns(projects.length) === 2 ? 45 : 30}vw, (width >= 40rem) 45vw, 90vw`}
                  />
                ) : (
                  <div className={`${styles.shot} ${styles.placeholder}`} aria-hidden='true'>
                    {t.noImage}
                  </div>
                )}
                {/* The title link stretches over the whole card: one big touch target */}
                <h3>
                  {project.url ? (
                    <a className={styles.cardLink} href={project.url}>
                      {project.name}
                    </a>
                  ) : (
                    project.name
                  )}
                </h3>
                {project.description && <p>{project.description}</p>}
                {project.tags && <p className={styles.meta}>{project.tags.join(' · ')}</p>}
              </article>
            ))}
          </div>
        </section>

        <div className={styles.cols}>
          <section id='experience' data-el='section#experience'>
            <h2>{t.experience}</h2>
            <ol className={styles.timeline}>
              {experience.map((job) => (
                <li key={`${job.company}-${job.role}`}>
                  {(job.start || job.end) && (
                    <span className={styles.dim}>{formatPeriod(job, lang, t.now)}</span>
                  )}
                  <span>
                    <strong>{job.role}</strong> ·{' '}
                    {job.url ? <a href={job.url}>{job.company}</a> : job.company}
                  </span>
                  {job.highlights && (
                    <ul>
                      {job.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
            <h3 className={styles.subhead}>{t.education}</h3>
            <ul className={styles.timeline}>
              {education.map((item) => (
                <li key={item.institution}>
                  {item.end && (
                    <span className={styles.dim}>{formatYearMonth(item.end, lang)}</span>
                  )}
                  {item.degree && <strong>{item.degree}</strong>}
                  <span>
                    {item.url ? <a href={item.url}>{item.institution}</a> : item.institution}
                  </span>
                  {item.honors && <span className={styles.dim}>{item.honors.join(' · ')}</span>}
                </li>
              ))}
            </ul>
            <h3 className={styles.subhead}>{t.certifications}</h3>
            <ul className={styles.timeline}>
              {certifications.map((certification) => (
                <li key={certification.name}>
                  <span className={styles.dim}>{formatYearMonth(certification.date, lang)}</span>
                  <strong>
                    {certification.url ? (
                      <a href={certification.url}>{certification.name}</a>
                    ) : (
                      certification.name
                    )}
                  </strong>
                  <span>{certification.issuer}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id='skills' data-el='section#skills'>
            <h2>{t.skills}</h2>
            {skills.map(({ category, items }) => (
              <div key={category} className={styles.group}>
                <h3 className={styles.groupName}>{category.toLowerCase()}</h3>
                <ul className={styles.skills}>
                  {items.map((skill) => (
                    <li key={skill}>{skill.toLowerCase()}</li>
                  ))}
                </ul>
              </div>
            ))}
            <h3 className={styles.subhead}>{t.languages}</h3>
            <ul className={styles.timeline}>
              {languages.map(({ name: language, level }) => (
                // One text node: a language name alone could equal another language's label
                <li key={language}>{`${language} — ${level}`}</li>
              ))}
            </ul>
          </section>
        </div>

        <section id='contact' className={styles.contact} data-el='section#contact'>
          <p className={styles.dim}>{t.contactNote}</p>
          <h2>{t.contact}</h2>
          <ul className={styles.contactLinks}>
            {links.email && (
              <li>
                <CopyEmail email={links.email} labels={dict.email} />
              </li>
            )}
            <li>
              <a href={links.github}>github</a>
            </li>
            <li>
              <a href={links.linkedin}>linkedin</a>
            </li>
          </ul>
        </section>
      </main>

      <footer className={styles.foot} data-el='footer'>
        <span>
          © <CurrentYear buildYear={buildYear} /> {name.toLowerCase()}
        </span>
        <a href={pagePath(lang, PAGES.privacy)}>{dict.legal.privacy.toLowerCase()}</a>
      </footer>
    </div>
  );
};

export default RawBwSkin;

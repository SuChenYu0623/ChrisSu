import type { ReactNode } from 'react';
import { profile } from '../../data/profile';
import { formatPeriod } from '../../lib/experience';
import { ExperienceLength } from './ExperienceLength';
import styles from './IntroductionPage.module.css';

const cards: { label: string; value: ReactNode }[] = [
  { label: 'Education', value: profile.school },
  { label: 'Currently', value: profile.company },
  { label: 'Experience', value: <ExperienceLength /> },
  { label: 'Certification', value: profile.certification },
];

export function About() {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionLabel}>About</h2>
      <div className={styles.aboutGrid}>
        {cards.map((card) => (
          <div key={card.label} className={styles.aboutCard}>
            <p className={styles.aboutLabel}>{card.label}</p>
            <p className={styles.aboutValue}>{card.value}</p>
          </div>
        ))}
      </div>
      <ol className={styles.timeline}>
        {profile.experience.map((item) => (
          <li key={item.start} className={styles.timelineItem}>
            <p className={styles.timelinePeriod}>{formatPeriod(item)}</p>
            <div>
              <p className={styles.timelineTitle}>
                {item.org}
                <span className={styles.timelineRole}>{item.role}</span>
              </p>
              {item.summary && <p className={styles.timelineSummary}>{item.summary}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

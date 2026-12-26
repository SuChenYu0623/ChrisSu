import { profile } from '../../data/profile';
import styles from './IntroductionPage.module.css';

const cards: { label: string; value: string }[] = [
  { label: 'Education', value: profile.school },
  { label: 'Currently', value: profile.company },
  { label: 'Experience', value: profile.experienceLength },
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
          <li key={item.period} className={styles.timelineItem}>
            <p className={styles.timelinePeriod}>{item.period}</p>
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

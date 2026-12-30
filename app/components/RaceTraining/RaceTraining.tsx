'use client';

import { MessageCircle, Phone, User, Users, UsersRound } from 'lucide-react';
import Button from '../Button/Button';
import styles from './styles.module.css';

const BENEFITS = [
    { title: 'Run Stronger', text: 'Build your pace across all 8 km.' },
    { title: 'Master the Stations', text: 'Get technique coaching on sleds, carries, lunges and wall balls.' },
    { title: 'Take Off Tired Legs', text: 'Practice going straight from a station into the next run.' },
    { title: 'Know Your Numbers', text: 'Finish with a time and a clear list of what to improve.' },
];

const ENTRY_OPTIONS = [
    { label: 'Go Solo', icon: User },
    { label: 'Pair Up', icon: Users },
    { label: 'Bring a Team of Four', icon: UsersRound },
];

export default function RaceTraining() {
    return (
        <section id="race-training" className={styles.section} aria-labelledby="race-training-heading">
            <div className={styles.container}>
                <div className={styles.columns}>
                    <div>
                        <h2 id="race-training-heading" className={styles.heading}>
                            <span className={styles.headingSolid}>Don’t Just Enter.</span>{' '}
                            <span className={styles.headingAccent}>Arrive Ready.</span>
                        </h2>
                        <p className={styles.subtitle}>Build up to race day with coached race training.</p>

                        <ul className={styles.benefits}>
                            {BENEFITS.map(benefit => (
                                <li key={benefit.title} className={styles.benefit}>
                                    <h3 className={styles.benefitTitle}>{benefit.title}</h3>
                                    <p className={styles.benefitText}>{benefit.text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className={styles.card}>
                        <h3 className={styles.cardHeading}>
                            First-timers and experienced racers are both welcome.
                        </h3>

                        <ul className={styles.options}>
                            {ENTRY_OPTIONS.map(({ label, icon: Icon }) => (
                                <li key={label} className={styles.option}>
                                    <span>{label}</span>
                                    <Icon className={styles.optionIcon} aria-hidden="true" />
                                </li>
                            ))}
                        </ul>

                        <Button href="#hero-form" size="lg" className={`w-full ${styles.action}`}>
                            Enrol Now
                        </Button>
                    </div>
                </div>

                <div className={styles.contactBar}>
                    <p className={styles.contactText}>Contact us for pricing</p>
                    <div className={styles.contactActions}>
                        <Button href="https://wa.me/919886665597" variant="secondary" className={styles.action}>
                            <MessageCircle size={18} aria-hidden="true" />
                            WhatsApp Us
                        </Button>
                        <Button href="tel:+919886665597" className={styles.action}>
                            <Phone size={18} aria-hidden="true" />
                            Call Now
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}

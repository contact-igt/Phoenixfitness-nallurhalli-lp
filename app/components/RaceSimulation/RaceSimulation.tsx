'use client';

import { motion } from 'framer-motion';
import {
    ArrowLeftFromLine,
    ArrowRightFromLine,
    ChevronsUp,
    Footprints,
    MountainSnow,
    Target,
    Waves,
    Weight,
} from 'lucide-react';
import Button from '../Button/Button';
import styles from './styles.module.css';

const STATS = [
    { value: '8', unit: 'km', label: 'Running' },
    { value: '8', label: 'Workout Stations' },
    { value: '1', label: 'Clock' },
];

const STATIONS = [
    { icon: MountainSnow, name: 'Ski Erg', target: '1,000 m' },
    { icon: ArrowRightFromLine, name: 'Sled Push', target: '50 m' },
    { icon: ArrowLeftFromLine, name: 'Sled Pull', target: '50 m' },
    { icon: ChevronsUp, name: 'Burpee Broad Jumps', target: '80 m' },
    { icon: Waves, name: 'Rowing', target: '1,000 m' },
    { icon: Weight, name: 'Farmers Carry', target: '200 m' },
    { icon: Footprints, name: 'Sandbag Lunges', target: '100 m' },
    { icon: Target, name: 'Wall Balls', target: '100 reps' },
];

export default function RaceSimulation() {
    return (
        <section id="race-simulations" className={styles.section}>
            <div className={styles.banner}>
                <span className={styles.checkers} aria-hidden="true" />
                <p className={styles.bannerText}>Race Simulations Now at Phoenix</p>
                <span className={styles.checkers} aria-hidden="true" />
            </div>

            <div className={styles.container}>
                <div className={styles.intro}>
                    <h2 className={styles.heading}>
                        <span className={styles.headingSolid}>Feel Race Day</span>{' '}
                        <span className={styles.headingOutline}>Before</span>{' '}
                        <span className={styles.headingAccent}>Race Day</span>
                    </h2>

                    <ul className={styles.stats}>
                        {STATS.map(stat => (
                            <li key={stat.label} className={styles.stat}>
                                <span className={styles.statValue}>
                                    {stat.value}
                                    {stat.unit && <span className={styles.statUnit}> {stat.unit}</span>}
                                </span>{' '}
                                <span className={styles.statLabel}>{stat.label}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <p className={styles.formula}>Run 1 km. Hit a station. Repeat 8 times.</p>

                <ol className={styles.grid}>
                    {STATIONS.map(({ icon: Icon, name, target }, i) => (
                        <motion.li
                            key={name}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: (i % 4) * 0.1 }}
                            className={styles.card}
                        >
                            <span className={styles.runLabel}>Run 1 km</span>
                            <Icon className={styles.icon} aria-hidden="true" />
                            <h3 className={styles.stationName}>{name}</h3>
                            <p className={styles.target}>{target}</p>
                            <span className={styles.stationNumber} aria-hidden="true">{i + 1}</span>
                        </motion.li>
                    ))}
                </ol>

                <div className={styles.ctaWrapper}>
                    <Button href="#hero-form" size="lg">
                        Reserve My Slot
                    </Button>
                </div>
            </div>
        </section>
    );
}

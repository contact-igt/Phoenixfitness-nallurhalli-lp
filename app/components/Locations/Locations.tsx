'use client';

import { motion } from 'framer-motion';
import { MapPin, Ruler, Play, ExternalLink } from 'lucide-react';
import SectionHeading from '../SectionHeading/SectionHeading';
import { OTHER_BRANCHES, type Branch } from '@/app/data/constants';
import styles from './styles.module.css';

function LocationCard({ branch }: {
    branch: Omit<Branch, 'offers'>;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className={styles.card}
        >
            <div className={styles.header}>
                <div className={styles.iconWrapper}>
                    <MapPin size={24} />
                </div>
                <div className={styles.size}>
                    <Ruler size={18} /> {branch.size}
                </div>
            </div>
            <h3 className={styles.title}>{branch.name}</h3>
            <p className={styles.address}>{branch.address}</p>
            <div className={styles.ctaGroup}>
                <a
                    className={styles.cta}
                    href="https://offers.phoenix-fitness.co/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    View Pricing <Play size={16} className={styles.playIcon} />
                </a>
                <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.ctaLocation}
                >
                    View Location <ExternalLink size={14} />
                </a>
            </div>
        </motion.div>
    );
}

export default function Locations() {
    return (
        <section id="locations" className={styles.section}>
            <div className={styles.container}>
                <SectionHeading subtitle="Phoenix Fitness locations across Bengaluru">
                    Explore Our <span className={styles.highlight}>Other Branches</span>
                </SectionHeading>
                <div className={styles.grid}>
                    {OTHER_BRANCHES.map((branch) => (
                        <LocationCard key={branch.id} branch={branch} />
                    ))}
                </div>
            </div>
        </section>
    );
}

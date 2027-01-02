'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import styles from './styles.module.css';

interface BranchSelectProps {
    ref?: React.Ref<HTMLButtonElement>;
    label: string;
    options: readonly string[];
    value?: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    disabled?: boolean;
    error?: string;
}

// Select-only combobox (WAI-ARIA pattern). A native <select> cannot style its opened list.
export default function BranchSelect({ ref, label, options, value, onChange, onBlur, disabled, error }: BranchSelectProps) {
    const ID = useId();
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const expanded = open && !disabled;
    const list = useRef<HTMLUListElement>(null);

    useEffect(() => {
        if (expanded) list.current?.scrollIntoView({ block: 'nearest' });
    }, [expanded]);

    const show = (index = Math.max(0, options.indexOf(value ?? ''))) => {
        setActive(index);
        setOpen(true);
    };
    const choose = (index: number) => {
        onChange(options[index]);
        setOpen(false);
    };

    const onKeyDown = (e: React.KeyboardEvent) => {
        const last = options.length - 1;
        const letter = e.key.length === 1 && e.key !== ' '
            ? options.findIndex(option => option.toLowerCase().startsWith(e.key.toLowerCase()))
            : -1;

        if (letter >= 0) show(letter);
        else if (!expanded) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') show();
            else if (e.key === 'Home') show(0);
            else if (e.key === 'End') show(last);
            else return; // Enter and Space reach onClick, which opens the list.
        }
        else if (e.key === 'ArrowDown') setActive(Math.min(last, active + 1));
        else if (e.key === 'ArrowUp') setActive(Math.max(0, active - 1));
        else if (e.key === 'Home') setActive(0);
        else if (e.key === 'End') setActive(last);
        else if (e.key === 'Enter' || e.key === ' ') choose(active);
        else if (e.key === 'Escape') setOpen(false);
        else {
            if (e.key === 'Tab') choose(active);
            return;
        }
        e.preventDefault();
    };

    return (
        <div className={styles.inputGroup}>
            <label id={`${ID}-label`} htmlFor={ID} className={styles.label}>{label}</label>
            <div className={styles.selectWrapper}>
                <button
                    ref={ref}
                    id={ID}
                    type="button"
                    role="combobox"
                    aria-labelledby={`${ID}-label`}
                    aria-haspopup="listbox"
                    aria-expanded={expanded}
                    aria-controls={`${ID}-list`}
                    aria-activedescendant={expanded ? `${ID}-${active}` : undefined}
                    aria-required="true"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${ID}-error` : undefined}
                    className={styles.selectTrigger}
                    disabled={disabled}
                    onClick={() => (expanded ? setOpen(false) : show())}
                    onKeyDown={onKeyDown}
                    onBlur={() => { setOpen(false); onBlur(); }}
                >
                    <MapPin size={18} className={styles.selectIcon} aria-hidden="true" />
                    <span className={value ? styles.selectValue : styles.selectPlaceholder}>
                        {value || 'Select branch'}
                    </span>
                    <ChevronDown size={18} className={styles.selectChevron} aria-hidden="true" />
                </button>

                <ul ref={list} id={`${ID}-list`} role="listbox" aria-labelledby={`${ID}-label`} className={styles.optionList} hidden={!expanded}>
                    {options.map((option, index) => (
                        <li
                            key={option}
                            id={`${ID}-${index}`}
                            role="option"
                            aria-selected={option === value}
                            data-active={index === active}
                            className={styles.option}
                            onMouseDown={e => e.preventDefault()} // keep focus on the combobox
                            onMouseMove={() => setActive(index)}
                            onClick={() => choose(index)}
                        >
                            {option}
                            {option === value && <Check size={16} aria-hidden="true" />}
                        </li>
                    ))}
                </ul>
            </div>
            {error && <p id={`${ID}-error`} className={styles.errorText}>{error}</p>}
        </div>
    );
}

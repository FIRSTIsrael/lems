'use client';

import { useTranslations } from 'next-intl';
import {
  useScoresheetGeneralTranslations,
  useScoresheetMissionTranslations
} from '@lems/localization';
import { ensureArray } from '@lems/shared/utils/arrays';
import type { MissionSchema, ScoresheetClauseValue } from '@lems/shared/scoresheet';
import { useMissionContext } from '../mission-context';
import { EquipmentSymbol } from './equipment-symbol';
import type { FoundersLayout } from './print-layouts';
import styles from './scoresheet-print.module.css';

function ForumCount({ value, options }: { value: ScoresheetClauseValue; options: string[] }) {
  const t = useTranslations('pages.tools.scorer');
  const items = ensureArray(value);
  const count = items.includes('none') ? (items.length === 1 ? 0 : null) : items.length || null;

  return (
    <div className={styles.clause}>
      <span>{t('forumCount')}</span>
      <div className={styles.choices}>
        {options.map((option, n) => (
          <span key={option} className={count === n ? styles.selected : undefined}>
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PrintedMission({
  season,
  mission,
  layout
}: {
  season: string;
  mission: MissionSchema;
  layout: FoundersLayout;
}) {
  const { missions } = useMissionContext();
  const answers = missions.find(m => m.id === mission.id)?.clauses;
  const { title, description, getClauseDescription, getClauseLabel } =
    useScoresheetMissionTranslations(season, mission.id);
  const { yes, no } = useScoresheetGeneralTranslations(season);
  const t = useTranslations('pages.tools.scorer');
  const number = /^m(\d+)$/.exec(mission.id)?.[1];

  return (
    <section className={styles.mission}>
      <div className={styles.title}>
        {number && <span>{t('missionNumber', { number })}</span>}
        {title}
        {mission.noEquipment && <EquipmentSymbol />}
      </div>
      {description && <div className={styles.description}>{description}</div>}
      {mission.clauses.map((clause, index) => {
        const value = answers?.[index]?.value ?? null;
        const key = [mission.id, index].join('-');
        if (mission.id === layout.forumCountMission && clause.options) {
          return <ForumCount key={key} value={value} options={clause.options} />;
        }
        const choices = clause.type === 'boolean' ? [false, true] : clause.options;
        return (
          <div className={styles.clause} key={key}>
            <span>{getClauseDescription(index)}</span>
            {clause.type === 'number' ? (
              <strong className={styles.number}>{value}</strong>
            ) : (
              <div className={styles.choices}>
                {choices?.map(choice => (
                  <span
                    key={String(choice)}
                    className={value === choice ? styles.selected : undefined}
                  >
                    {typeof choice === 'boolean'
                      ? choice
                        ? yes
                        : no
                      : getClauseLabel(index, choice)}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

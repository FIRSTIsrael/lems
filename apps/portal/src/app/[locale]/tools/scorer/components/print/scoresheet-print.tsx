'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  useScoresheetGeneralTranslations,
  useScoresheetMissionTranslations
} from '@lems/localization';
import { ensureArray } from '@lems/shared/utils/arrays';
import type { MissionSchema, ScoresheetClauseValue } from '@lems/shared/scoresheet';
import NoEquipmentImage from '../../../../../../../public/assets/scoresheet/no-equipment.svg';
import { Paper, PracticePrint } from '../../../components/practice-print';
import { useToolScoresheet } from '../../hooks/use-tool-scoresheet';
import { FutureScoresheet } from './future-scoresheet';
import { useMissionContext } from '../mission-context';
import { printLayouts, type FoundersLayout } from './print-layouts';
import styles from './scoresheet-print.module.css';

function PracticeScore() {
  const t = useTranslations();
  const { points, missions, validatorErrors, missionErrors } = useMissionContext();
  const answered = missions.some(m => m.clauses.some(c => c.value != null));
  if (missionErrors.length || validatorErrors.length) {
    return (
      <strong className={styles.warning}>
        {t('pages.tools.scorer.invalid')}{' '}
        <bdi dir="ltr">{missionErrors.map(error => error.mission?.toUpperCase()).join(', ')}</bdi>
      </strong>
    );
  }
  return (
    <strong>
      {t('teamDay.practiceScore')} ·{' '}
      {answered ? t('pages.tools.scorer.score', { points }) : '_______'}
    </strong>
  );
}

function EquipmentSymbol() {
  return <Image src={NoEquipmentImage} alt="" width={17} height={17} loading="eager" />;
}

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

function PrintedMission({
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

function ScoresheetHeader({ layout }: { layout: FoundersLayout }) {
  const t = useTranslations();

  return (
    <header className={styles.header}>
      <div className={styles.identification}>
        <Image
          unoptimized
          src="/assets/print/fll-challenge.webp"
          alt=""
          width={112}
          height={66}
          loading="eager"
        />
        <Image unoptimized src={layout.logo} alt="" width={95} height={68} loading="eager" />
        <div className={styles.fields}>
          <div>
            <span>{t('eventResults.team')}</span>
            <span>{t('pages.tools.scorer.round')}</span>
            <span>{t('pages.tools.scorer.referee')}</span>
            <span>{t('teamDay.table')}</span>
          </div>
          <strong>{t('pages.tools.scorer.signature')}</strong>
        </div>
      </div>
      <div className={styles.legend}>
        <EquipmentSymbol />
        <div>
          {t('practiceTools.equipment')}
          <div>{t('pages.tools.scorer.equipmentNote')}</div>
        </div>
      </div>
      <PracticeScore />
    </header>
  );
}

function FoundersScoresheet({ layout }: { layout: FoundersLayout }) {
  const t = useTranslations();
  const { season, missions } = useToolScoresheet();
  const split = missions.findIndex(m => m.id === layout.secondColumnStartsAt);
  const sections = missions.map(mission => (
    <PrintedMission key={mission.id} season={season} mission={mission} layout={layout} />
  ));

  return (
    <Paper className={styles.sheet}>
      <div className={styles[season]}>
        <div className={styles.column}>
          <ScoresheetHeader layout={layout} />
          {sections.slice(0, split)}
        </div>
        <div className={styles.column}>
          {sections.slice(split)}
          <div className={styles.gp}>
            <strong>{t('pages.tools.scorer.gp')}</strong>
            <div>
              {(['developing', 'accomplished', 'exceeds'] as const).map((level, index) => (
                <span key={level}>
                  {t(`shared.rubrics.columns.${level}`)}
                  <br />
                  {index + 2}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Paper>
  );
}

export function ScoresheetPrint() {
  const { season } = useToolScoresheet();
  const layout = printLayouts[season];
  if (!layout) return null;

  return (
    <PracticePrint orientation={layout.orientation}>
      {layout.template === 'future' ? (
        <FutureScoresheet layout={layout}>
          <PracticeScore />
        </FutureScoresheet>
      ) : (
        <FoundersScoresheet layout={layout} />
      )}
    </PracticePrint>
  );
}

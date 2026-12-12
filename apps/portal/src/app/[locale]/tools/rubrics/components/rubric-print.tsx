'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  useAwardTranslations,
  useJudgingCategoryTranslations,
  useRubricsGeneralTranslations,
  useRubricsTranslations
} from '@lems/localization';
import { getRubricColors, getRubrics, rubricColumns } from '@lems/shared/rubrics';
import { RubricFieldRows } from '@lems/shared/rubrics/rubric-field-rows';
import type { JudgingCategory } from '@lems/types/judging';
import { PracticePrint, Paper } from '../../components/practice-print';
import { useToolEdition } from '../../hooks/use-tool-edition';
import type { RubricDrafts } from '../hooks/use-rubric';
import { useRubricLabel } from '../hooks/use-rubric-label';
import { RubricRadioIcon } from './desktop/rubric-radio-icon';
import { useRubricContext } from './rubric-context';
import styles from './rubric-print.module.css';

const categories = ['innovation-project', 'robot-design'] as const;
type Category = (typeof categories)[number];
const feedbackOrder = ['core-values', ...categories] as const;
const feedbackFields = ['greatJob', 'thinkAbout'] as const;
type Answer = { category: JudgingCategory; field: string; section?: string; text: string };
type AnswerText = (category: JudgingCategory, field: string) => string | undefined;

const answerKey = ({ category, field }: Answer) => `${category}.${field}`;

function collectAnswers(drafts: RubricDrafts, schema: ReturnType<typeof getRubrics>) {
  const entries: Answer[] = [];
  for (const category of categories) {
    for (const section of schema[category].sections) {
      for (const field of section.fields) {
        const data = drafts[category].values.fields[field.id];
        if (data?.value === 4 && data.notes)
          entries.push({ category, section: section.id, field: field.id, text: data.notes });
      }
    }
  }
  for (const category of feedbackOrder) {
    for (const field of feedbackFields) {
      const text = drafts[category].values.feedback?.[field];
      if (text) entries.push({ category, field, text });
    }
  }
  return entries;
}

function AnswerHeading({ entry }: { entry: Answer }) {
  const edition = useToolEdition();
  const { getCategory } = useJudgingCategoryTranslations(edition);
  const { getFeedbackTitle } = useRubricsGeneralTranslations(edition);
  const { category, field, section } = entry;
  return (
    <strong>
      {getCategory(category)} ·{' '}
      {section ? (
        <Criterion category={category} section={section} field={field} />
      ) : (
        getFeedbackTitle(field === 'greatJob' ? 'greatJob' : 'thinkAbout')
      )}
    </strong>
  );
}

function Criterion({
  category,
  section,
  field
}: {
  category: JudgingCategory;
  section: string;
  field: string;
}) {
  return useRubricLabel(category, section, field).title;
}

export function RubricPrint() {
  const edition = useToolEdition();
  const { drafts } = useRubricContext();
  const entries = useMemo(() => collectAnswers(drafts, getRubrics(edition)), [drafts, edition]);
  const [overflow, setOverflow] = useState<string[]>([]);
  const extra = entries.filter(entry => overflow.includes(answerKey(entry)));
  const t = useTranslations('pages.tools.rubrics');

  // Measure the actual font, newlines and mixed scripts against the available space.
  // Oversized answers get a numbered reference and unrestricted flow on following pages.
  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      const probe = document.createElement('div');
      probe.dir = 'auto';
      probe.className = styles.probe;
      probe.style.setProperty('display', 'block', 'important');
      document.body.append(probe);
      const longer = entries.filter(entry => {
        const note = !!entry.section;
        probe.style.width = note ? '38mm' : '89mm';
        probe.style.fontSize = note ? '8pt' : '10pt';
        probe.style.height = note ? '11mm' : '35mm';
        probe.textContent = entry.text;
        return probe.scrollHeight > probe.clientHeight || probe.scrollWidth > probe.clientWidth;
      });
      probe.remove();
      const keys = longer.map(answerKey);
      setOverflow(previous =>
        previous.length === keys.length && previous.every((key, index) => key === keys[index])
          ? previous
          : keys
      );
    });
    return () => {
      cancelled = true;
    };
  }, [entries]);

  const answer: AnswerText = (category, field) => {
    const entry = entries.find(item => item.category === category && item.field === field);
    if (!entry) return;
    const index = extra.indexOf(entry);
    return index < 0 ? entry.text : '[' + (index + 1) + ']';
  };

  return (
    <PracticePrint orientation="portrait">
      {categories.map(category => (
        <RatingSheet key={category} category={category} answer={answer} />
      ))}
      <FeedbackSheet answer={answer} />
      {!!extra.length && (
        <section className={styles.continuation}>
          <h2>
            {t('field-notes-label')} · {t('mobile-feedback')}
          </h2>
          {extra.map((entry, index) => (
            <div key={answerKey(entry)}>
              <div className={styles.answerLabel}>
                <bdi dir="ltr">[{index + 1}]</bdi> <AnswerHeading entry={entry} />
              </div>
              <p dir="auto">{entry.text}</p>
            </div>
          ))}
        </section>
      )}
    </PracticePrint>
  );
}

function Heading({ category }: { category?: Category }) {
  const t = useTranslations('pages.tools.rubrics');
  const edition = useToolEdition();
  const { getCategory } = useJudgingCategoryTranslations(edition);
  const future = edition === 'future';
  const instructions = !category ? 'feedback' : future ? 'futureRatings' : 'ratings';
  return (
    <>
      <div className={styles.heading}>
        <Image
          src={future ? '/assets/print/fll-future.webp' : '/assets/print/fll-challenge.webp'}
          alt="FIRST LEGO League"
          width={150}
          height={92}
          unoptimized
          loading="eager"
        />
        <div>
          <strong style={{ color: getRubricColors(edition, category ?? 'core-values').main }}>
            {category ? getCategory(category) : t('sessionFeedback')}
          </strong>
          <div className={styles.identity}>
            <div>{t('number')}</div>
            <div>{t('name')}</div>
            <div>{t('room')}</div>
          </div>
        </div>
      </div>
      <div className={styles.guidance}>
        <strong>{t('print.instructions')}</strong>
        {t('print.' + instructions)}
      </div>
    </>
  );
}

function CheckBox({ coreValues, checked = false }: { coreValues?: boolean; checked?: boolean }) {
  if (coreValues) {
    return (
      <RubricRadioIcon
        checked={checked}
        isCoreValues
        sx={{ fontSize: '5.5mm', color: checked ? 'primary.dark' : 'inherit' }}
      />
    );
  }
  return (
    <svg className={styles.checkbox} viewBox="0 0 20 20" aria-hidden>
      <rect x="1" y="1" width="18" height="18" stroke="currentColor" fill="none" />
      {checked && <path d="M3 10 8 15 17 5" fill="none" stroke="#00447c" strokeWidth="3" />}
    </svg>
  );
}

function RatingSheet({ category, answer }: { category: Category; answer: AnswerText }) {
  const t = useTranslations('pages.tools.rubrics');
  const edition = useToolEdition();
  const { drafts } = useRubricContext();
  const { getColumnTitle, coreValuesExplanation } = useRubricsGeneralTranslations(edition);
  const { getSectionTitle, getSectionDescription, getFieldCriterion, getFieldLevel } =
    useRubricsTranslations(category, edition);
  const { sections, layout } = getRubrics(edition)[category];
  const colors = getRubricColors(edition, category);
  const criteria = layout === 'criteria';
  return (
    <Paper className={styles.sheet}>
      <Heading category={category} />
      <table className={criteria ? styles.criteria : styles.levels}>
        <thead>
          <tr>
            {criteria && <th className={styles.criterion}>{t('print.criterion')}</th>}
            {rubricColumns.map((level, index) => (
              <th key={level} style={{ backgroundColor: colors.columns[index] }}>
                {getColumnTitle(level)}
                <br />
                {index + 1}
                {level === 'exceeds' && <small>{t('field-notes-placeholder')}</small>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sections.map(section => (
            <Fragment key={section.id}>
              <tr>
                <th
                  colSpan={criteria ? 5 : 4}
                  className={styles.section}
                  style={{ backgroundColor: colors.section }}
                >
                  <strong>{getSectionTitle(section.id)}</strong> ·{' '}
                  {getSectionDescription(section.id)}
                </th>
              </tr>
              {section.fields.map(field => {
                const rating = drafts[category].values.fields[field.id]?.value;
                const control = (value: number) => (
                  <>
                    <CheckBox checked={value === rating} coreValues={field.coreValues} />
                    {value === 4 && rating === 4 && (
                      <span dir="auto" className={styles.cellNote}>
                        {answer(category, field.id)}
                      </span>
                    )}
                  </>
                );
                // Future has a dedicated criterion column. Founders describes each level separately.
                return criteria ? (
                  <tr key={field.id}>
                    <td>{getFieldCriterion(section.id, field.id)}</td>
                    {rubricColumns.map((level, index) => (
                      <td key={level}>
                        <div>{control(index + 1)}</div>
                      </td>
                    ))}
                  </tr>
                ) : (
                  <RubricFieldRows
                    key={field.id}
                    getLevelLabel={level => getFieldLevel(section.id, field.id, level)}
                    renderControl={control}
                  />
                );
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
      <div className={styles.legend}>
        <CheckBox coreValues />
        {coreValuesExplanation}
      </div>
    </Paper>
  );
}

function FeedbackSheet({ answer }: { answer: AnswerText }) {
  const t = useTranslations('pages.tools.rubrics.print');
  const edition = useToolEdition();
  const { getCategory } = useJudgingCategoryTranslations(edition);
  const { getFeedbackTitle } = useRubricsGeneralTranslations(edition);
  const { getName, getDescription } = useAwardTranslations(edition);
  const future = edition === 'future';
  const awards = future
    ? ['rising-all-star', 'inspiration']
    : ['impact', 'breakthrough', 'rising-all-star', 'motivate'];
  const order: readonly JudgingCategory[] = future ? [...categories, 'core-values'] : feedbackOrder;
  return (
    <Paper className={styles.sheet}>
      <Heading />
      <table className={styles.feedback}>
        <thead>
          <tr>
            {feedbackFields.map(field => (
              <th key={field}>{getFeedbackTitle(field)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {order.map(category => (
            <Fragment key={category}>
              <tr>
                <th
                  colSpan={2}
                  className={styles.section}
                  style={{ backgroundColor: getRubricColors(edition, category).section }}
                >
                  <strong>{getCategory(category)}</strong>
                  {!future && <> · {t('prompts.' + category)}</>}
                </th>
              </tr>
              <tr>
                {feedbackFields.map(field => (
                  <td key={field}>
                    <div dir="auto">{answer(category, field)}</div>
                  </td>
                ))}
              </tr>
            </Fragment>
          ))}
        </tbody>
      </table>
      <div className={styles.awards}>
        <p>{t('optionalAwards')}</p>
        {awards.map(award => (
          <div key={award}>
            <CheckBox />
            <strong>{getName(award)}</strong>
            <span>{getDescription(award)}</span>
          </div>
        ))}
      </div>
    </Paper>
  );
}

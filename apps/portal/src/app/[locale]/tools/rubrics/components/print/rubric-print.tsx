'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useJudgingCategoryTranslations, useRubricsGeneralTranslations } from '@lems/localization';
import { getRubrics } from '@lems/shared/rubrics';
import type { JudgingCategory } from '@lems/types/judging';
import { PracticePrint } from '../../../components/practice-print';
import { useToolEdition } from '../../../hooks/use-tool-edition';
import type { RubricDrafts } from '../../hooks/use-rubric';
import { useRubricLabel } from '../../hooks/use-rubric-label';
import { feedbackFields, useRubricContext } from '../rubric-context';
import { FeedbackSheet } from './feedback-sheet';
import { RatingSheet } from './rating-sheet';
import { categories, feedbackOrder, type AnswerText } from './rubric-print-utils';
import styles from './rubric-print.module.css';

type Answer = { category: JudgingCategory; field: string; section?: string; text: string };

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
    return index < 0 ? entry.text : `[${index + 1}]`;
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

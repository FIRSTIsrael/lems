import { useState, useEffect, useRef } from 'react';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { JudgingCategory, JUDGING_CATEGORIES } from '@lems/types/judging';
import { getRubrics } from '@lems/shared/rubrics';
import type { Edition } from '@lems/shared/edition';
import { useToolEdition } from '../../hooks/use-tool-edition';
import { RubricFormValues } from '../rubric-types';
import { getEmptyRubric } from '../rubric-utils';

export interface RubricData {
  id: string;
  version: string;
  category: JudgingCategory;
  values: RubricFormValues;
}

export type RubricDrafts = Record<JudgingCategory, RubricData>;

interface RubricsDb extends DBSchema {
  rubrics: {
    key: string;
    value: RubricData;
  };
}

const getRubricKey = (edition: Edition, category: JudgingCategory) =>
  edition === 'founders' ? `rubric-${category}` : `rubric-${edition}-${category}`;

export const useRubric = (category: JudgingCategory) => {
  const edition = useToolEdition();
  const rubricsVersion = getRubrics(edition)._version;
  const dbRef = useRef<IDBPDatabase<RubricsDb> | null>(null);
  const [stored, setStored] = useState<Map<string, RubricData>>();

  // Printing needs every category, including those the visitor hasn't opened this session.
  useEffect(() => {
    let cancelled = false;
    const initDb = async () => {
      const db = await openDB<RubricsDb>('rubrics-database', 1, {
        upgrade(db) {
          if (!db.objectStoreNames.contains('rubrics')) {
            db.createObjectStore('rubrics', { keyPath: 'id', autoIncrement: false });
          }
        }
      });

      const records = await db.getAll('rubrics');
      if (cancelled) {
        db.close();
        return;
      }
      dbRef.current = db;
      setStored(new Map(records.map(record => [record.id, record])));
    };

    initDb();
    return () => {
      cancelled = true;
      dbRef.current?.close();
      dbRef.current = null;
    };
  }, []);

  const drafts = Object.fromEntries(
    JUDGING_CATEGORIES.map(key => {
      const id = getRubricKey(edition, key);
      const saved = stored?.get(id);
      const draft =
        saved?.version === rubricsVersion && saved.category === key
          ? saved
          : { id, category: key, version: rubricsVersion, values: getEmptyRubric(edition, key) };
      return [key, draft];
    })
  ) as RubricDrafts;
  const rubric = drafts[category];

  const updateRubric = async (values: RubricFormValues) => {
    const next = { ...rubric, values };
    // A print or category switch may happen before the IndexedDB write resolves.
    setStored(previous => new Map(previous).set(next.id, next));
    await dbRef.current?.put('rubrics', next);
  };

  const resetRubric = async () => {
    const db = dbRef.current;
    if (!db) return;
    const tx = db.transaction('rubrics', 'readwrite');
    const store = tx.objectStore('rubrics');
    // Reset all categories' drafts, but only for the current edition
    const keys = JUDGING_CATEGORIES.map(c => getRubricKey(edition, c));
    await Promise.all(keys.map(key => store.delete(key)));
    await tx.done;
    setStored(previous => {
      const remaining = new Map(previous);
      for (const key of keys) remaining.delete(key);
      return remaining;
    });
  };

  return { rubric, drafts, updateRubric, resetRubric, loading: !stored };
};

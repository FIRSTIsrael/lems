import { useCallback, useEffect, useRef, useState } from 'react';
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
type RubricEdit = (values: RubricFormValues) => RubricFormValues;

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
  // A pending read or save must never replace a newer local edit.
  const revisionRef = useRef(0);
  const [stored, setStored] = useState<Map<string, RubricData>>();

  // Printing needs every category, including those the visitor hasn't opened this session.
  const refresh = useCallback(async () => {
    const db = dbRef.current;
    if (!db) return;
    const request = ++revisionRef.current;
    const records = await db.getAll('rubrics');
    if (request === revisionRef.current) {
      setStored(new Map(records.map(record => [record.id, record])));
    }
  }, [setStored]);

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

      if (cancelled) {
        db.close();
        return;
      }
      dbRef.current = db;
      await refresh();
    };

    initDb();
    return () => {
      cancelled = true;
      revisionRef.current = 0;
      dbRef.current?.close();
      dbRef.current = null;
    };
  }, [refresh]);

  useEffect(() => {
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [category, edition, refresh]);

  const getDraft = (key: JudgingCategory, saved?: RubricData): RubricData =>
    saved?.version === rubricsVersion && saved.category === key
      ? saved
      : {
          id: getRubricKey(edition, key),
          category: key,
          version: rubricsVersion,
          values: getEmptyRubric(edition, key)
        };

  const drafts = Object.fromEntries(
    JUDGING_CATEGORIES.map(key => [key, getDraft(key, stored?.get(getRubricKey(edition, key)))])
  ) as RubricDrafts;
  const rubric = drafts[category];

  const updateRubric = async (edit: RubricEdit) => {
    const db = dbRef.current;
    if (!db) return;
    const { id } = rubric;
    const apply = (saved?: RubricData) => {
      const draft = getDraft(category, saved);
      return { ...draft, values: edit(draft.values) };
    };

    // A print or category switch may happen before the IndexedDB write resolves.
    const request = ++revisionRef.current;
    setStored(previous => new Map(previous).set(id, apply(previous?.get(id))));

    // Merge just this edit into the latest draft, even when two tabs save at once.
    const tx = db.transaction('rubrics', 'readwrite');
    const next = apply(await tx.store.get(id));
    await tx.store.put(next);
    await tx.done;
    if (request === revisionRef.current) {
      setStored(previous => new Map(previous).set(id, next));
    }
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
    await refresh();
  };

  return { rubric, drafts, updateRubric, resetRubric, loading: !stored };
};

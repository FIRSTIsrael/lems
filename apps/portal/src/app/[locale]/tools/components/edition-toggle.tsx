'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import type { Edition } from '@lems/shared/edition';
import { ChoiceGroup } from '../../components/filter-controls';
import { useToolEdition } from '../hooks/use-tool-edition';

export const EditionToggle: React.FC = () => {
  const t = useTranslations('pages.tools.edition');
  const edition = useToolEdition();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleChange = (value: Edition) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'founders') params.delete('edition');
    else params.set('edition', value);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <ChoiceGroup<Edition>
      label={t('label')}
      value={edition}
      onChange={handleChange}
      options={[
        { value: 'founders', label: t('founders') },
        { value: 'future', label: t('future') }
      ]}
    />
  );
};

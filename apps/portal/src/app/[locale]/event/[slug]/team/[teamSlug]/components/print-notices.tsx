import { useLocale, useTranslations } from 'next-intl';
import { QRCodeSVG } from 'qrcode.react';
import { clockFormat, dateFormat } from '../../../../../../../lib/date-format';
import styles from './team-day-print.module.css';

export function PrintNotices({
  timezone,
  printedAt,
  stale,
  url
}: {
  timezone: string;
  printedAt: number;
  stale: boolean;
  url: string;
}) {
  const t = useTranslations('teamDay');
  const locale = useLocale();
  const date = dateFormat(locale, timezone).format(printedAt);
  const time = clockFormat(locale, timezone).format(printedAt);
  return (
    <footer>
      <div className={styles.update}>
        <div>
          <strong>{t(stale ? 'printedAt' : 'printAsOf', { date, time })}</strong>
          <div>{t('printLatest')}</div>
          <a dir="ltr" href={url}>
            {url}
          </a>
        </div>
        {url && url.length < 2300 && (
          <QRCodeSVG value={url} size={112} marginSize={4} level="M" aria-hidden />
        )}
      </div>
      <div lang="en" dir="ltr" className={styles.legal}>
        <strong>Think before you print; Go green, go paperless</strong>
        <p>
          <i>FIRST</i>®, the <i>FIRST®</i> logo, <i>FIRST®</i> Robotics Competition, <i>FIRST®</i>{' '}
          Tech Challenge, and <i>FIRST®</i> CANOPY™ are trademarks of For Inspiration and
          Recognition of Science and Technology (<i>FIRST®</i>). LEGO® is a registered trademark of
          the LEGO Group and is a jointly held trademark of <i>FIRST®</i> and the LEGO Group.
        </p>
      </div>
    </footer>
  );
}

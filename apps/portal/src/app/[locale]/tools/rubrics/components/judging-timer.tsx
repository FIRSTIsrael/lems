'use client';

import { Stack, Typography, Box } from '@mui/material';
import { useJudgingSessionStageTranslations } from '@lems/localization';
import type { Edition } from '@lems/shared/edition';
import { useLocale, useTranslations } from 'next-intl';
import { PracticeBar, PracticeTimer } from '../../components/practice-timer';
import { formatTime } from '../../hooks/use-practice-clock';
import { useToolEdition } from '../../hooks/use-tool-edition';
import { useJudgingTimer, getPracticeJudgingStages } from '../hooks/use-judging-timer';

const JudgingTimerContent = ({ edition }: { edition: Edition }) => {
  const stages = getPracticeJudgingStages(edition, useLocale());
  const t = useTranslations('practiceTools');
  const { getStage } = useJudgingSessionStageTranslations(edition);
  const [timerState, timerControls] = useJudgingTimer(edition);
  const { currentStage, stageTimeRemaining, totalTimeRemaining, isRunning, isFinished } =
    timerState;
  const { start, pause, resume, stop, reset, forward, back } = timerControls;
  const stage = stages[currentStage];
  const elapsed = stage.duration - stageTimeRemaining;

  return (
    <PracticeBar maxWidth="lg">
      <Stack sx={{ py: 0.5, gap: 0.5, flex: '1 1 50%', minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {getStage(stage.id)}
        </Typography>
        <Stack direction="row" sx={{ gap: 0.5, maxWidth: 360 }} aria-hidden>
          {stages.map((step, index) => (
            <Box key={step.id} sx={{ flex: 1, bgcolor: 'divider', height: 4 }}>
              <Box
                sx={{
                  height: '100%',
                  bgcolor: 'primary.main',
                  width:
                    index < currentStage
                      ? '100%'
                      : index === currentStage
                        ? (elapsed / step.duration) * 100 + '%'
                        : 0
                }}
              />
            </Box>
          ))}
        </Stack>
      </Stack>
      <PracticeTimer
        time={formatTime(stageTimeRemaining)}
        running={isRunning}
        finished={isFinished}
        initial={currentStage === 0 && elapsed === 0}
        start={elapsed === 0 ? start : resume}
        pause={pause}
        stop={stop}
        reset={reset}
        stageControls={{
          back: currentStage > 0 ? back : undefined,
          restart: elapsed > 1,
          forward: currentStage < stages.length - 1 ? forward : undefined
        }}
      >
        <Typography variant="body2" color="text.secondary">
          {t('remaining')} <bdi dir="ltr">{formatTime(totalTimeRemaining)}</bdi>
        </Typography>
      </PracticeTimer>
    </PracticeBar>
  );
};

export const JudgingTimer: React.FC = () => {
  const edition = useToolEdition();
  return <JudgingTimerContent key={edition} edition={edition} />;
};

import { useI18n } from '@/lib/i18n';
import type { CommentTone } from '@/lib/game';

const TONE_TO_NUM: Record<CommentTone, number> = { bad: 5, ok: 5, good: 5, great: 5 };

// Returns a random comment string for the given tone, using i18n translations.
export const usePassengerComment = () => {
  const { t } = useI18n();
  return (tone: CommentTone): string => {
    const n = TONE_TO_NUM[tone];
    const idx = Math.floor(Math.random() * n) + 1;
    return t(`comment.${tone}.${idx}`);
  };
};

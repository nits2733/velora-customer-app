import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';

/** Which Grihvasu services an idea involves, as a single quiet line. Plain text so the whole card stays one tap target. */
export function ServiceLine({ names }: { names?: string[] }) {
  if (!names?.length) return null;
  return (
    <AppText variant="caption" color={colors.forest} numberOfLines={1} accessibilityLabel={`Grihvasu services: ${names.join(', ')}`}>
      {names.join(' · ')}
    </AppText>
  );
}

import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import type { RoomConfig } from '@/content/rooms/types';
import { briefStore } from '@/state/briefStore';
import { colors, radius, screenGutter } from '@/theme';
import { planNote, planToBriefPatch, type Plan } from '@/utils/roomBrief';

const NEXT = ['Grihvasu reviews your requirements', 'A suitable professional is assigned', 'You get an itemised quotation to accept or decline'];

interface Props {
  config: RoomConfig;
  /** Category id of this room, so the request form opens with the room already chosen. */
  categoryId?: number;
  /** Designs to attach: the ones the customer saved for this room. */
  designIds: string[];
}

/**
 * A short guided start: what the room is for, what to change, how big, and a few optional details. It fills in the
 * full-home draft (room, work for that room, a note, saved designs) and opens the request form, so nothing is asked twice.
 */
export function RoomPlanner({ config, categoryId, designIds }: Props) {
  const planner = config.planner;
  const [plan, setPlan] = useState<Plan>({ type: null, improve: [], size: null, answers: {} });
  const note = planNote(config, plan);
  const ready = plan.type !== null || plan.improve.length > 0;
  const typeOptions = planner.typeOptions ?? config.types;
  const extra = planner.extra ?? [];

  const toggle = (id: string) =>
    setPlan({ ...plan, improve: plan.improve.includes(id) ? plan.improve.filter((i) => i !== id) : [...plan.improve, id] });

  const answer = (questionId: string, optionId: string, multi: boolean | undefined) => {
    const current = plan.answers?.[questionId] ?? [];
    const next = multi
      ? current.includes(optionId)
        ? current.filter((o) => o !== optionId)
        : [...current, optionId]
      : current[0] === optionId
        ? []
        : [optionId];
    setPlan({ ...plan, answers: { ...plan.answers, [questionId]: next } });
  };

  const proceed = () => {
    briefStore.patch('full-home', planToBriefPatch(config, briefStore.get('full-home'), plan, designIds));
    router.push({ pathname: '/request/new', params: categoryId ? { service: 'full-home', room: String(categoryId) } : { service: 'full-home' } });
  };

  return (
    <View style={styles.wrap}>
      <AppText variant="body" color={colors.inkSoft}>
        {planner.intro}
      </AppText>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          1. {planner.typeQuestion}
        </AppText>
        <View style={styles.chips}>
          {typeOptions.map((t) => (
            <Chip key={t.id} label={t.label} selected={plan.type === t.id} onPress={() => setPlan({ ...plan, type: plan.type === t.id ? null : t.id })} />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          2. {planner.improveQuestion ?? 'What would you like to improve?'}
        </AppText>
        <View style={styles.chips}>
          {planner.improvements.map((i) => (
            <Chip key={i.id} label={i.label} selected={plan.improve.includes(i.id)} onPress={() => toggle(i.id)} />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          3. {planner.sizeQuestion ?? 'Approximate room size'}
        </AppText>
        <View style={styles.chips}>
          {planner.sizes.map((s) => (
            <Chip key={s.id} label={s.label} selected={plan.size === s.id} onPress={() => setPlan({ ...plan, size: plan.size === s.id ? null : s.id })} />
          ))}
        </View>
      </View>

      {extra.length ? (
        <View style={styles.group}>
          <AppText variant="h3" accessibilityRole="header">
            A few more details
          </AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            Optional. They help the professional plan the right set-up.
          </AppText>
          {extra.map((q) => (
            <View key={q.id} style={styles.group}>
              <AppText variant="bodyStrong">{q.label}</AppText>
              <View style={styles.chips}>
                {q.options.map((o) => (
                  <Chip key={o.id} label={o.label} selected={(plan.answers?.[q.id] ?? []).includes(o.id)} onPress={() => answer(q.id, o.id, q.multi)} />
                ))}
              </View>
              {q.warn && (plan.answers?.[q.id] ?? []).some((id) => q.warn?.when.includes(id)) ? (
                <View style={styles.warn} accessibilityRole="alert">
                  <AppText variant="caption" color={colors.ink}>
                    {q.warn.text}
                  </AppText>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.brief} accessibilityLiveRegion="polite">
        <AppText variant="eyebrow" color={colors.clay}>
          Your {config.noun} brief
        </AppText>
        <AppText variant="bodyStrong">{note || 'Choose a few options above to start your brief.'}</AppText>
        {designIds.length ? (
          <AppText variant="caption" color={colors.forestDeep}>
            {designIds.length} saved design{designIds.length === 1 ? '' : 's'} will be attached.
          </AppText>
        ) : null}
      </View>

      <View style={styles.next}>
        <AppText variant="captionStrong">What happens next</AppText>
        {NEXT.map((t, i) => (
          <AppText key={t} variant="caption" color={colors.inkSoft}>
            {i + 1}. {t}
          </AppText>
        ))}
      </View>

      <Button label={ready ? 'Continue planning' : 'Choose an option to continue'} onPress={ready ? proceed : () => undefined} variant={ready ? 'primary' : 'quiet'} />
      <AppText variant="caption" color={colors.inkMuted}>
        You will add dimensions, photos and any other details on the next screens.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 18, paddingHorizontal: screenGutter },
  group: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  warn: { padding: 12, borderRadius: radius.md, backgroundColor: colors.dangerSoft },
  brief: { gap: 4, padding: 14, borderRadius: radius.lg, backgroundColor: colors.forestSoft },
  next: { gap: 2 },
});

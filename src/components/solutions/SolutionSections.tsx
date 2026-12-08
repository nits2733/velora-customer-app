import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { DesignPicture } from '@/components/room/DesignCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { roomConfigFor } from '@/content/rooms';
import { routeIdFor, serviceCatalog } from '@/content/serviceDetails';
import type { Solution } from '@/content/solutions';
import { pickPhotos, MAX_PHOTOS } from '@/services/uploadService';
import { briefStore, useBrief } from '@/state/briefStore';
import { solutionStore } from '@/state/solutionStore';
import type { Category } from '@/types/api';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { OTHER_AREA, designsForRoom, firstSentence, planSummary, type SolutionSelection } from '@/utils/solutionBrief';

const NOTE_MAX = 150;
const THUMB_W = 150;

/** What is going wrong, as situations the customer will recognise, before any solution is offered. */
export function ProblemBlock({ solution }: { solution: Solution }) {
  return (
    <View style={styles.pad}>
      <AppText variant="body" color={colors.inkSoft}>
        {solution.problem.body}
      </AppText>
      <AppText variant="bodyStrong">You might recognise some of these situations:</AppText>
      <View style={styles.situations} accessibilityRole="list">
        {solution.problem.situations.map((s) => (
          <View key={s.title} style={styles.situation} accessible accessibilityLabel={s.body ? `${s.title}. ${s.body}` : s.title}>
            <Feather name="minus-circle" size={16} color={colors.clay} style={styles.tick} />
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{s.title}</AppText>
              {s.body ? (
                <AppText variant="caption" color={colors.inkSoft}>
                  {s.body}
                </AppText>
              ) : null}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/** The practical ideas, each with what it does for the customer. Choosing among them happens in the planner below. */
export function IdeaGrid({ solution }: { solution: Solution }) {
  return (
    <View style={styles.gap}>
      {solution.ideasIntro ? (
        <AppText variant="body" color={colors.inkSoft} style={styles.padX}>
          {solution.ideasIntro}
        </AppText>
      ) : null}
      <View style={styles.grid}>
        {solution.ideas.map((i) => (
          <View key={i.id} style={styles.idea} accessible accessibilityLabel={`${i.title}. ${i.body}`}>
            <View style={styles.iconWrap}>
              <Feather name={i.icon} size={18} color={colors.forest} />
            </View>
            <AppText variant="bodyStrong">{i.title}</AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              {i.body}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

interface RoomExamplesProps {
  solution: Solution;
  categories: Category[];
  /** Ids of designs added to the plan. */
  attached: string[];
}

/**
 * The solution room by room: what the room gets out of it, ideas to explore, and real designs from that room's gallery with
 * a line on what each one is. A design can be opened, or added to your plan as a reference. A room with no matching design
 * shows only the description.
 */
export function RoomExamples({ solution, categories, attached }: RoomExamplesProps) {
  const openRoom = (room: string) => {
    const category = categories.find((c) => c.serviceGroup === 'HOME_PROJECT' && c.name === room);
    if (category) router.push({ pathname: '/room/[id]', params: { id: String(category.id) } });
  };

  return (
    <View style={styles.list}>
      {solution.rooms.map((r) => {
        const designs = designsForRoom(solution, r.room);
        const canOpen = !!categories.find((c) => c.serviceGroup === 'HOME_PROJECT' && c.name === r.room) && !!roomConfigFor(r.room);
        return (
          <View key={r.room} style={styles.roomCard}>
            <AppText variant="h3">{r.room}</AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              {r.how}
            </AppText>
            {r.explore?.length ? (
              <View style={styles.explore}>
                <AppText variant="captionStrong">Ideas to explore</AppText>
                {r.explore.map((line) => (
                  <View key={line} style={styles.bullet}>
                    <Feather name="check" size={14} color={colors.forest} style={styles.tick} />
                    <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
                      {line}
                    </AppText>
                  </View>
                ))}
              </View>
            ) : null}
            {designs.length ? (
              <View style={styles.designs}>
                {designs.map((d) => {
                  const on = attached.includes(d.id);
                  return (
                    <View key={d.id} style={styles.design}>
                      <Pressable
                        onPress={() => router.push({ pathname: '/room/design/[id]', params: { id: d.id } })}
                        accessibilityRole="link"
                        accessibilityLabel={`${d.title}. View details`}
                      >
                        <DesignPicture design={d} width={THUMB_W} height={96} />
                        <View style={styles.designBody}>
                          <AppText variant="captionStrong" numberOfLines={2}>
                            {d.title}
                          </AppText>
                          <AppText variant="caption" color={colors.inkSoft} numberOfLines={4}>
                            {firstSentence(d.about)}
                          </AppText>
                        </View>
                      </Pressable>
                      <Pressable
                        onPress={() => solutionStore.toggleDesign(solution.id, d.id)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: on }}
                        accessibilityLabel={`${on ? 'Remove' : 'Add'} ${d.title} ${on ? 'from' : 'to'} your plan as a reference`}
                        style={[styles.attach, on && styles.attachOn]}
                      >
                        <Feather name={on ? 'check' : 'plus'} size={14} color={on ? colors.forestDeep : colors.ink} />
                        <AppText variant="captionStrong" color={on ? colors.forestDeep : colors.ink}>
                          {on ? 'Added to My Plan' : 'Use as Reference'}
                        </AppText>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            ) : null}
            {canOpen ? (
              <Pressable onPress={() => openRoom(r.room)} accessibilityRole="link" accessibilityLabel={`Explore ${r.room} Designs`} style={styles.link}>
                <AppText variant="captionStrong" color={colors.forest}>
                  Explore {r.room} Designs →
                </AppText>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

/** The Velora services that carry the solution out. Each opens its own page. */
export function RelatedServices({ solution, categories }: { solution: Solution; categories: Category[] }) {
  return (
    <View style={styles.list}>
      {solution.services.map((s) => {
        const config = serviceCatalog[s.key];
        const id = routeIdFor(s.key, categories);
        if (!config) return null;
        return (
          <Pressable
            key={s.key}
            style={styles.service}
            disabled={!id}
            onPress={() => id && router.push({ pathname: '/service/[id]', params: { id } })}
            accessibilityRole="link"
            accessibilityLabel={`${config.name}. ${s.blurb}`}
          >
            <View style={styles.iconWrap}>
              <Feather name={config.icon as 'home'} size={18} color={colors.forest} />
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{config.name}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                {s.blurb}
              </AppText>
            </View>
            <Feather name="chevron-right" size={18} color={colors.inkMuted} />
          </Pressable>
        );
      })}
    </View>
  );
}

interface PlannerProps {
  solution: Solution;
  selection: SolutionSelection;
  onApply: () => void;
}

/**
 * Plan this improvement: which areas, the biggest problem, which improvements, a description of the home, photographs and
 * anything else. A live summary shows what has been chosen. Everything, and every design added above, goes into one full-home
 * request that Velora reviews; photographs are the same ones the request form shows. There is no professional to pick.
 */
export function SolutionPlanner({ solution, selection, onApply }: PlannerProps) {
  const photos = useBrief('full-home').photos;
  const [photoError, setPhotoError] = useState<string | null>(null);
  const summary = planSummary(solution, selection, photos.length);

  const addPhotos = async () => {
    setPhotoError(null);
    const result = await pickPhotos(MAX_PHOTOS - photos.length);
    if (result.status === 'denied') setPhotoError('Allow photo access in your settings to attach pictures.');
    if (result.status === 'picked') briefStore.patch('full-home', { photos: [...photos, ...result.uris].slice(0, MAX_PHOTOS) });
  };

  return (
    <View style={styles.planner}>
      <AppText variant="body" color={colors.inkSoft}>
        You do not need to know which furniture or renovation service you need. Tell us what is not working in your home and what you would like to achieve. Your choices and the designs you add are carried into your request.
      </AppText>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          Which areas of your home need improvement?
        </AppText>
        <AppText variant="caption" color={colors.inkSoft}>
          Select all that apply.
        </AppText>
        <View style={styles.chips}>
          {[...solution.rooms.map((r) => r.room), OTHER_AREA].map((room) => (
            <Chip key={room} label={room} selected={selection.rooms.includes(room)} onPress={() => solutionStore.toggleRoom(solution.id, room)} />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          What is the biggest problem you want to solve?
        </AppText>
        <View style={styles.chips}>
          {solution.problems.map((p) => (
            <Chip key={p.id} label={p.label} selected={selection.problems.includes(p.id)} onPress={() => solutionStore.toggleProblem(solution.id, p.id)} />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          What improvements would you like?
        </AppText>
        <AppText variant="caption" color={colors.inkSoft}>
          Select everything relevant. Ideas that help with your problems are added for you.
        </AppText>
        <View style={styles.chips}>
          {solution.ideas.map((i) => (
            <Chip key={i.id} label={i.title} selected={selection.ideas.includes(i.id)} onPress={() => solutionStore.toggleIdea(solution.id, i.id)} />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          Tell us a little more about your home
        </AppText>
        <AppText variant="caption" color={colors.inkSoft}>
          Share details such as approximate room dimensions, existing furniture, how many people use the space and anything that should stay.
        </AppText>
        <TextInput
          value={selection.details}
          onChangeText={(t) => solutionStore.setDetails(solution.id, t)}
          multiline
          textAlignVertical="top"
          maxLength={NOTE_MAX}
          placeholder="For example: the bedroom is about 10 by 12 ft, four of us use the living room"
          placeholderTextColor={colors.inkMuted}
          accessibilityLabel="About your home"
          style={styles.note}
        />
      </View>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          Add photographs (optional)
        </AppText>
        <AppText variant="caption" color={colors.inkSoft}>
          Upload pictures of your existing rooms or areas you would like to improve. Up to {MAX_PHOTOS} photos. Designs you add above are attached too.
        </AppText>
        {photoError ? (
          <AppText variant="caption" color={colors.clay}>
            {photoError}
          </AppText>
        ) : null}
        <View style={styles.thumbs}>
          {photos.map((uri) => (
            <View key={uri} style={styles.thumb}>
              <RemoteImage src={uri} width={80} height={80} style={styles.thumbImg} />
              <Pressable
                style={styles.remove}
                onPress={() => briefStore.patch('full-home', { photos: photos.filter((p) => p !== uri) })}
                accessibilityRole="button"
                accessibilityLabel="Remove photo"
              >
                <Feather name="x" size={14} color={colors.white} />
              </Pressable>
            </View>
          ))}
        </View>
        {photos.length < MAX_PHOTOS ? <Button label="Add photos" variant="quiet" onPress={addPhotos} /> : null}
      </View>

      <View style={styles.group}>
        <AppText variant="h3" accessibilityRole="header">
          Anything else we should know?
        </AppText>
        <TextInput
          value={selection.note}
          onChangeText={(t) => solutionStore.setNote(solution.id, t)}
          multiline
          textAlignVertical="top"
          maxLength={NOTE_MAX}
          placeholder="For example: we have two children and need more storage, or we are renting and want changes without major alterations"
          placeholderTextColor={colors.inkMuted}
          accessibilityLabel="Anything else we should know"
          style={styles.note}
        />
      </View>

      <View style={styles.summary} accessibilityLiveRegion="polite">
        <AppText variant="eyebrow" color={colors.clay}>
          Your improvement plan
        </AppText>
        {summary.rows.length ? (
          summary.rows.map((row) => (
            <View key={row.label} style={styles.summaryRow}>
              <AppText variant="captionStrong">{row.label}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                {row.value}
              </AppText>
            </View>
          ))
        ) : (
          <AppText variant="caption" color={colors.inkSoft}>
            Your choices will appear here as you make them.
          </AppText>
        )}
        {summary.hint ? (
          <AppText variant="caption" color={colors.clay}>
            {summary.hint}
          </AppText>
        ) : null}
        <AppText variant="caption" color={colors.inkMuted}>
          You can change any of this before you send it.
        </AppText>
      </View>

      <Button label={summary.label} variant={summary.ready ? 'primary' : 'quiet'} onPress={summary.ready ? onApply : () => undefined} />

      <View style={styles.next}>
        <AppText variant="bodyStrong">What happens next?</AppText>
        <AppText variant="caption" color={colors.inkSoft}>
          Velora reviews your requirements, assigns a suitable professional and shares an itemised quotation covering the agreed work. You can review it before deciding whether to proceed. Submitting a request does not commit you to accepting the quotation.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: 10 },
  pad: { paddingHorizontal: screenGutter, gap: 10 },
  padX: { paddingHorizontal: screenGutter },
  situations: { gap: 8 },
  situation: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  bullet: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  tick: { marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: screenGutter },
  idea: { flexGrow: 1, flexBasis: '47%', minWidth: 150, gap: 4, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  iconWrap: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  list: { gap: 10, paddingHorizontal: screenGutter },
  roomCard: { gap: 6, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  explore: { gap: 4, marginTop: 2 },
  designs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  design: { width: THUMB_W, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.bg },
  designBody: { gap: 2, padding: 8 },
  attach: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 44, borderTopWidth: 1, borderTopColor: colors.border },
  attachOn: { backgroundColor: colors.forestSoft },
  link: { minHeight: 44, justifyContent: 'center' },
  service: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  planner: { gap: 20, paddingHorizontal: screenGutter },
  group: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  note: { minHeight: 96, padding: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, color: colors.ink, fontFamily: 'PlusJakartaSans_400Regular', fontSize: 15 },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumb: { width: 80, height: 80, borderRadius: radius.md, overflow: 'hidden' },
  thumbImg: { width: 80, height: 80 },
  remove: { position: 'absolute', top: 4, right: 4, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  summary: { gap: 6, padding: 14, borderRadius: radius.lg, backgroundColor: colors.forestSoft },
  summaryRow: { gap: 1 },
  next: { gap: 4, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
});

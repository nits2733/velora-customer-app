import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, ScrollView, TextInput, View, useWindowDimensions } from 'react-native';
import { DesignPicture } from '@/components/room/DesignCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { roomConfigFor } from '@/content/rooms';
import type { RoomDesign } from '@/content/rooms/types';
import { routeIdFor, serviceCatalog } from '@/content/serviceDetails';
import type { Solution } from '@/content/solutions';
import { pickPhotos, MAX_PHOTOS } from '@/services/uploadService';
import { briefStore, useBrief } from '@/state/briefStore';
import { solutionStore } from '@/state/solutionStore';
import type { Category } from '@/types/api';
import { colors, radius, screenGutter, shadow } from '@/theme';
import { OTHER_AREA, designsForRoom, firstSentence, firstSentences, planSummary, type SolutionSelection } from '@/utils/solutionBrief';

const NOTE_MAX = 150;
const GAP = 12;
const CARD_W = 224;
const CARD_IMG_H = 236;

/** What is going wrong, as four short cards the customer will recognise, before any solution is offered. */
export function ProblemBlock({ solution }: { solution: Solution }) {
  const { width } = useWindowDimensions();
  const problemW = Math.floor((width - screenGutter * 2 - GAP) / 2);
  const problemImgH = Math.round((problemW * 3) / 4);
  return (
    <View style={styles.pad}>
      <AppText variant="body" color={colors.inkSoft}>
        {firstSentences(solution.problem.body, 2)}
      </AppText>
      <View style={styles.problemGrid} accessibilityRole="list">
        {solution.problem.situations.map((s) => (
          <View key={s.title} style={[styles.problem, { width: problemW }]} accessible accessibilityLabel={s.body ? `${s.title}. ${s.body}` : s.title}>
            {s.image ? (
              <RemoteImage src={s.image} width={problemW} height={problemImgH} style={{ width: '100%', height: problemImgH }} />
            ) : (
              <View style={styles.problemIcon}>
                <Feather name={s.icon ?? 'minus-circle'} size={20} color={colors.clay} />
              </View>
            )}
            <View style={styles.problemBody}>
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

/** The practical ideas as picture cards, each with one line on what it does and a way on to real examples. */
export function IdeaGrid({ solution, onViewIdeas }: { solution: Solution; onViewIdeas?: () => void }) {
  const { width } = useWindowDimensions();
  const cardW = Math.floor((width - screenGutter * 2 - GAP) / 2);
  const imgH = Math.round((cardW * 3) / 4);
  return (
    <View style={styles.gap}>
      {solution.ideasIntro ? (
        <AppText variant="body" color={colors.inkSoft} style={styles.padX}>
          {solution.ideasIntro}
        </AppText>
      ) : null}
      <View style={styles.ideaGrid}>
        {solution.ideas.map((i) => (
          <View key={i.id} style={[styles.idea, { width: cardW }]} accessible accessibilityLabel={`${i.title}. ${i.body}`}>
            {i.image ? (
              <RemoteImage src={i.image} width={cardW} height={imgH} style={{ width: '100%', height: imgH }} />
            ) : (
              <View style={[styles.ideaIcon, { height: imgH }]}>
                <Feather name={i.icon} size={28} color={colors.forest} />
              </View>
            )}
            <View style={styles.ideaBody}>
              <AppText variant="bodyStrong" numberOfLines={2}>
                {i.title}
              </AppText>
              <AppText variant="caption" color={colors.inkSoft} numberOfLines={3}>
                {i.short ?? firstSentence(i.body)}
              </AppText>
              {onViewIdeas ? (
                <Pressable onPress={onViewIdeas} accessibilityRole="link" accessibilityLabel={`View ideas for ${i.title}`} style={styles.viewIdeas}>
                  <AppText variant="captionStrong" color={colors.forest}>
                    View ideas →
                  </AppText>
                </Pressable>
              ) : null}
            </View>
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
  /** Called after a design is added to or removed from the plan, so the page can confirm it. */
  onToggled?: (design: RoomDesign, added: boolean) => void;
}

/**
 * The solution room by room: what the room gets out of it, ideas to explore, and a swipe gallery of real designs from that
 * room's gallery. A design can be opened, or added to the plan as a reference with the heart or the button, which stay in step.
 * Everything added is carried into the request. A room with no matching design shows only the description.
 */
export function RoomExamples({ solution, categories, attached, onToggled }: RoomExamplesProps) {
  const openRoom = (room: string) => {
    const category = categories.find((c) => c.serviceGroup === 'HOME_PROJECT' && c.name === room);
    if (category)
      router.push({
        pathname: '/room/[id]',
        params: { id: String(category.id) },
      });
  };
  const toggle = (design: RoomDesign, on: boolean) => {
    solutionStore.toggleDesign(solution.id, design.id);
    onToggled?.(design, !on);
  };

  return (
    <View style={styles.rooms}>
      {solution.rooms.map((r) => {
        const designs = designsForRoom(solution, r.room);
        const canOpen = !!categories.find((c) => c.serviceGroup === 'HOME_PROJECT' && c.name === r.room) && !!roomConfigFor(r.room);
        return (
          <View key={r.room} style={styles.room}>
            <View style={styles.roomHead}>
              <AppText variant="h3">{r.room}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                {r.how}
              </AppText>
              {r.explore?.length ? (
                <View style={styles.explore}>
                  <AppText variant="captionStrong">Ideas to explore</AppText>
                  <View style={styles.pills}>
                    {r.explore.map((line) => (
                      <View key={line} style={styles.pill}>
                        <AppText variant="caption" color={colors.inkSoft}>
                          {line}
                        </AppText>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}
            </View>
            {designs.length ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.gallery}
                snapToInterval={CARD_W + GAP}
                decelerationRate="fast"
              >
                {designs.map((d) => {
                  const on = attached.includes(d.id);
                  return (
                    <View key={d.id} style={styles.design}>
                      <Pressable
                        onPress={() =>
                          router.push({
                            pathname: '/room/design/[id]',
                            params: { id: d.id },
                          })
                        }
                        accessibilityRole="link"
                        accessibilityLabel={`${d.title}. View details`}
                      >
                        <DesignPicture design={d} width={CARD_W} height={CARD_IMG_H} />
                        <View style={styles.designBody}>
                          <AppText variant="bodyStrong" numberOfLines={2}>
                            {d.title}
                          </AppText>
                          <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
                            {firstSentence(d.about)}
                          </AppText>
                        </View>
                      </Pressable>
                      <View style={styles.heart} pointerEvents="box-none">
                        <Pressable
                          onPress={() => toggle(d, on)}
                          hitSlop={8}
                          accessibilityRole="button"
                          accessibilityState={{ selected: on }}
                          accessibilityLabel={`${on ? 'Remove' : 'Save'} ${d.title} ${on ? 'from' : 'to'} My Plan`}
                          style={[styles.heartBtn, on && styles.heartBtnOn]}
                        >
                          <Feather name="heart" size={18} color={on ? colors.white : colors.ink} />
                        </Pressable>
                      </View>
                      <Pressable
                        onPress={() => toggle(d, on)}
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
              </ScrollView>
            ) : null}
            {canOpen ? (
              <Pressable onPress={() => openRoom(r.room)} accessibilityRole="link" accessibilityLabel={`View all ${r.room} designs`} style={styles.link}>
                <AppText variant="captionStrong" color={colors.forest}>
                  View all {r.room} designs →
                </AppText>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

/** The Grihvasu services that carry the solution out, as picture cards. Each opens its own page. */
export function RelatedServices({ solution, categories }: { solution: Solution; categories: Category[] }) {
  const { width } = useWindowDimensions();
  const w = width - screenGutter * 2;
  return (
    <View style={styles.list}>
      {solution.services.map((s) => {
        const config = serviceCatalog[s.key];
        const id = routeIdFor(s.key, categories);
        if (!config) return null;
        const photo = config.heroImages[0];
        return (
          <Pressable
            key={s.key}
            style={styles.service}
            disabled={!id}
            onPress={() => id && router.push({ pathname: '/service/[id]', params: { id } })}
            accessibilityRole="link"
            accessibilityLabel={`${config.name}. ${s.blurb}`}
          >
            {photo ? <RemoteImage src={photo} width={w} height={150} style={{ width: '100%', height: 150 }} /> : null}
            <View style={styles.serviceBody}>
              <View style={styles.flex}>
                <AppText variant="h3">{config.name}</AppText>
                <AppText variant="caption" color={colors.inkSoft} numberOfLines={2}>
                  {firstSentence(s.blurb)}
                </AppText>
              </View>
              <View style={styles.exploreService}>
                <AppText variant="captionStrong" color={colors.forest}>
                  Explore Service
                </AppText>
                <Feather name="arrow-right" size={14} color={colors.forest} />
              </View>
            </View>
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

/** One line per step on what it is for, so the customer always knows why they are being asked. */
const STEP_HELP = [
  'Pick the rooms you want to improve. You can choose more than one.',
  'What bothers you most? This helps us suggest the right improvements.',
  'Choose the ideas you like. Anything you saved above is already included.',
  'Optional, but details and photos help Grihvasu give a more accurate quotation. You can skip any of these.',
  'Check everything, change anything, then send it to Grihvasu. Sending does not commit you to anything.',
] as const;
const STEPS = ['Your spaces', 'Your challenges', 'Your ideas', 'Your home', 'Review'] as const;
/** Which step each summary row is changed on, so Review can send the customer back to it. */
const ROW_STEP: Record<string, number> = {
  'Areas selected': 0,
  'Problems to solve': 1,
  'Improvements requested': 2,
  'Design references': 2,
  Photographs: 3,
  'About your home': 3,
  'Anything else': 3,
};

/**
 * Plan this improvement as five short steps: the spaces, the problems, the ideas, the home (details, photographs, anything
 * else) and a review. Choices live in the solution store, so they survive moving between steps, and every design added above
 * is already attached, so nothing is asked twice. A compact summary can be opened at any step; Review shows it in full with a
 * way back to each answer. Everything goes into one full-home request that Grihvasu reviews; there is no professional to pick.
 */
export function SolutionPlanner({ solution, selection, onApply }: PlannerProps) {
  const photos = useBrief('full-home').photos;
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const summary = planSummary(solution, selection, photos.length);
  const last = STEPS.length - 1;
  const attachedDesigns = designsFor(selection.designs);
  const stepLabel = STEPS[step];

  const addPhotos = async () => {
    setPhotoError(null);
    const result = await pickPhotos(MAX_PHOTOS - photos.length);
    if (result.status === 'denied') setPhotoError('Allow photo access in your settings to attach pictures.');
    if (result.status === 'picked')
      briefStore.patch('full-home', {
        photos: [...photos, ...result.uris].slice(0, MAX_PHOTOS),
      });
  };
  const blocked = step === 0 && !summary.ready;

  return (
    <View style={styles.planner}>
      <View style={styles.progress}>
        <View style={styles.progressTop}>
          <AppText variant="eyebrow" color={colors.clay}>
            Step {step + 1} of {STEPS.length}
          </AppText>
          <AppText variant="captionStrong">{stepLabel}</AppText>
        </View>
        <View style={styles.steps}>
          {STEPS.map((label, i) => {
            const done = i < step;
            const here = i === step;
            const reachable = i <= step || summary.ready;
            return (
              <Pressable
                key={label}
                disabled={!reachable || here}
                onPress={() => setStep(i)}
                accessibilityRole="button"
                accessibilityState={{ selected: here, disabled: !reachable }}
                accessibilityLabel={`Step ${i + 1}: ${label}${done ? ', done' : ''}`}
                style={styles.stepItem}
              >
                <View style={[styles.stepDot, (done || here) && styles.stepDotOn, here && styles.stepDotHere]}>
                  {done ? (
                    <Feather name="check" size={12} color={colors.white} />
                  ) : (
                    <AppText variant="captionStrong" color={here ? colors.white : colors.inkMuted}>
                      {i + 1}
                    </AppText>
                  )}
                </View>
                <AppText
                  variant="caption"
                  color={here ? colors.forestDeep : colors.inkMuted}
                  style={[styles.stepLabel, here && styles.stepLabelHere]}
                  numberOfLines={2}
                >
                  {label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText variant="caption" color={colors.inkSoft}>
          {STEP_HELP[step]}
        </AppText>
      </View>

      {step < last ? (
        <View style={styles.miniSummary}>
          <Pressable
            onPress={() => setShowSummary((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded: showSummary }}
            accessibilityLabel="Your improvement plan"
            style={styles.miniHead}
          >
            <AppText variant="captionStrong" color={colors.forestDeep} style={styles.flex}>
              Your plan so far
              {summary.rows.length ? ` · ${summary.rows.length} item${summary.rows.length === 1 ? '' : 's'}` : ' · tap to see your choices'}
            </AppText>
            <Feather name={showSummary ? 'chevron-up' : 'chevron-down'} size={16} color={colors.forestDeep} />
          </Pressable>
          {showSummary ? (
            summary.rows.length ? (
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
            )
          ) : null}
        </View>
      ) : null}

      {step === 0 ? (
        <View style={styles.group}>
          <AppText variant="body" color={colors.inkSoft}>
            You do not need to know which furniture or renovation service you need. Tell us what is not working and Grihvasu will plan the rest.
          </AppText>
          <AppText variant="h3" accessibilityRole="header">
            Which areas of your home need improvement?
          </AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            Choose all the spaces you would like to transform.
          </AppText>
          <View style={styles.chips}>
            {[...solution.rooms.map((r) => r.room), OTHER_AREA].map((room) => (
              <Chip key={room} label={room} selected={selection.rooms.includes(room)} onPress={() => solutionStore.toggleRoom(solution.id, room)} />
            ))}
          </View>
          <AppText variant="captionStrong" color={colors.forest} accessibilityLiveRegion="polite">
            {selection.rooms.length ? `${selection.rooms.length} area${selection.rooms.length === 1 ? '' : 's'} selected` : summary.hint}
          </AppText>
        </View>
      ) : null}

      {step === 1 ? (
        <View style={styles.group}>
          <AppText variant="h3" accessibilityRole="header">
            What is the biggest problem you want to solve?
          </AppText>
          <AppText variant="caption" color={colors.inkSoft}>
            Pick any that apply. We will suggest improvements that help.
          </AppText>
          <View style={styles.chips}>
            {solution.problems.map((p) => (
              <Chip key={p.id} label={p.label} selected={selection.problems.includes(p.id)} onPress={() => solutionStore.toggleProblem(solution.id, p.id)} />
            ))}
          </View>
        </View>
      ) : null}

      {step === 2 ? (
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
          {attachedDesigns.length ? (
            <View style={styles.group}>
              <AppText variant="captionStrong">Your design references</AppText>
              <DesignThumbs designs={attachedDesigns} onRemove={(d) => solutionStore.toggleDesign(solution.id, d.id)} />
            </View>
          ) : null}
        </View>
      ) : null}

      {step === 3 ? (
        <View style={styles.group}>
          <View style={styles.card}>
            <AppText variant="h3" accessibilityRole="header">
              Tell us a little more about your home (optional)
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

          <View style={styles.card}>
            <AppText variant="h3" accessibilityRole="header">
              Add photographs (optional)
            </AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              Pictures of the rooms or corners you want to improve, up to {MAX_PHOTOS}. Designs you saved above are attached too.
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
                    onPress={() =>
                      briefStore.patch('full-home', {
                        photos: photos.filter((p) => p !== uri),
                      })
                    }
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

          <View style={styles.card}>
            <AppText variant="h3" accessibilityRole="header">
              Anything else we should know? (optional)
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
        </View>
      ) : null}

      {step === last ? (
        <View style={styles.group}>
          <View style={styles.summary} accessibilityLiveRegion="polite">
            <AppText variant="eyebrow" color={colors.clay}>
              Your improvement plan
            </AppText>
            {summary.rows.length ? (
              summary.rows.map((row) => (
                <View key={row.label} style={styles.summaryRow}>
                  <View style={styles.rowHead}>
                    <AppText variant="captionStrong">{row.label}</AppText>
                    <Pressable
                      onPress={() => setStep(ROW_STEP[row.label] ?? 0)}
                      accessibilityRole="button"
                      accessibilityLabel={`Edit ${row.label.toLowerCase()}`}
                      hitSlop={8}
                    >
                      <AppText variant="captionStrong" color={colors.forest}>
                        Edit
                      </AppText>
                    </Pressable>
                  </View>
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
            {attachedDesigns.length ? <DesignThumbs designs={attachedDesigns} onRemove={(d) => solutionStore.toggleDesign(solution.id, d.id)} /> : null}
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
              Grihvasu reviews your requirements, assigns a suitable professional and shares an itemised quotation covering the agreed work. You can review it
              before deciding whether to proceed. Submitting a request does not commit you to accepting the quotation.
            </AppText>
          </View>
        </View>
      ) : null}

      <View style={styles.nav}>
        {step > 0 ? <Button label="Back" variant="quiet" onPress={() => setStep(step - 1)} style={styles.navBtn} /> : null}
        {step < last ? (
          <Button
            label="Continue"
            variant={blocked ? 'quiet' : 'primary'}
            onPress={blocked ? () => undefined : () => setStep(step + 1)}
            style={styles.navBtn}
          />
        ) : null}
      </View>
    </View>
  );
}

const designsFor = (ids: string[]): RoomDesign[] => {
  const found: RoomDesign[] = [];
  for (const id of ids) {
    const room = id.split('-')[0];
    const match = ROOM_PREFIX[room] ? roomConfigFor(ROOM_PREFIX[room])?.designs.find((d) => d.id === id) : undefined;
    if (match) found.push(match);
  }
  return found;
};
const ROOM_PREFIX: Record<string, string> = {
  living: 'Living Room',
  bedroom: 'Bedroom',
  kitchen: 'Kitchen',
  dining: 'Dining Room',
  office: 'Office/Study',
  bathroom: 'Bathroom',
  outdoor: 'Balcony/Outdoor',
};

/** The designs attached to the plan, as small pictures that can be taken off again. */
function DesignThumbs({ designs, onRemove }: { designs: RoomDesign[]; onRemove: (design: RoomDesign) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.refs}>
      {designs.map((d) => (
        <View key={d.id} style={styles.ref}>
          <DesignPicture design={d} width={96} height={72} />
          <AppText variant="caption" numberOfLines={2} style={styles.refTitle}>
            {d.title}
          </AppText>
          <Pressable style={styles.remove} onPress={() => onRemove(d)} accessibilityRole="button" accessibilityLabel={`Remove ${d.title} from your plan`}>
            <Feather name="x" size={14} color={colors.white} />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: 10 },
  pad: { paddingHorizontal: screenGutter, gap: 12 },
  padX: { paddingHorizontal: screenGutter },
  problemGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  problem: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadow.card,
  },
  problemBody: { gap: 4, padding: 12 },
  problemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.amberSoft,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 12,
    marginBottom: 0,
  },
  ideaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
    paddingHorizontal: screenGutter,
  },
  idea: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadow.card,
  },
  ideaIcon: {
    width: '100%',
    backgroundColor: colors.forestSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ideaBody: { gap: 4, padding: 12 },
  viewIdeas: { minHeight: 44, justifyContent: 'center' },
  rooms: { gap: 20 },
  room: { gap: 12 },
  roomHead: { gap: 6, paddingHorizontal: screenGutter },
  explore: { gap: 6, marginTop: 2 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  gallery: { gap: GAP, paddingHorizontal: screenGutter },
  design: {
    width: CARD_W,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  designBody: { gap: 2, padding: 12, minHeight: 78 },
  heart: { position: 'absolute', top: 10, right: 10 },
  heartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartBtnOn: { backgroundColor: colors.clay },
  attach: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 44,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  attachOn: { backgroundColor: colors.forestSoft },
  link: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: screenGutter,
  },
  list: { gap: 12, paddingHorizontal: screenGutter },
  service: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadow.card,
  },
  serviceBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  exploreService: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  planner: { gap: 16, paddingHorizontal: screenGutter },
  progress: { gap: 8 },
  progressTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  steps: { flexDirection: 'row', alignItems: 'flex-start' },
  stepItem: { flex: 1, alignItems: 'center', gap: 4 },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotOn: { backgroundColor: colors.forest, borderColor: colors.forest },
  stepDotHere: {
    backgroundColor: colors.forestDeep,
    borderColor: colors.forestDeep,
  },
  stepLabel: { textAlign: 'center', fontSize: 11, lineHeight: 14 },
  stepLabelHere: { fontWeight: '700' },
  miniSummary: {
    gap: 6,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.forestSoft,
  },
  miniHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 32,
  },
  group: { gap: 10 },
  card: { gap: 10, padding: 14, borderRadius: radius.lg, backgroundColor: colors.surface, ...shadow.card },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  note: {
    minHeight: 96,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    color: colors.ink,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 15,
  },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumb: { width: 80, height: 80, borderRadius: radius.md, overflow: 'hidden' },
  thumbImg: { width: 80, height: 80 },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refs: { gap: 10 },
  ref: { width: 96, gap: 4 },
  refTitle: { marginTop: 2 },
  summary: {
    gap: 8,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.forestSoft,
  },
  summaryRow: { gap: 1 },
  rowHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  next: {
    gap: 4,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  nav: { flexDirection: 'row', gap: 10 },
  navBtn: { flex: 1 },
});

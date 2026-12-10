import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RequireSession } from '@/components/auth/RequireSession';
import { TextField } from '@/components/auth/TextField';
import { ServiceConfigurator } from '@/components/serviceDetail/ServiceConfigurator';
import { SafetyNotice } from '@/components/serviceDetail/ServiceSections';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { ErrorState } from '@/components/ui/ErrorState';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import { Skeleton } from '@/components/ui/Skeleton';
import { FULL_HOME_KEY, resolveConfig } from '@/content/serviceDetails';
import { useCategories } from '@/hooks/useCategories';
import { useLocation } from '@/hooks/useLocation';
import { useCreateRequest } from '@/hooks/useRequests';
import { MAX_FLOOR_PLANS, MAX_PHOTOS, pickPhotos, uploadService } from '@/services/uploadService';
import { briefStore, useBrief } from '@/state/briefStore';
import { createWithDesignFallback } from '@/utils/createRequest';
import { colors, fonts, radius, screenGutter } from '@/theme';
import { BUDGETS, LOCATION_MAX, SLOTS, TIMELINES, dayOptions, scheduledAtFor } from '@/utils/bookingForm';
import {
  CONDITIONS,
  EXTRA_LIMIT,
  PROPERTY_TYPES,
  designsById,
  resolveCategoryId,
  summaryLines,
  toProjectRequest,
  validateStep,
  type StepErrors,
} from '@/utils/projectBrief';
import { authErrorMessage } from '@/utils/validation';

const STEPS = ['Requirements', 'Property', 'Budget and schedule', 'Attachments', 'Review'] as const;
const LAST = STEPS.length;

function Group({ title, hint, error, children }: { title: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <AppText variant="h3" accessibilityRole="header">
        {title}
      </AppText>
      {hint ? (
        <AppText variant="caption" color={colors.inkSoft}>
          {hint}
        </AppText>
      ) : null}
      {children}
      {error ? (
        <AppText variant="caption" color={colors.danger} accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <View accessible accessibilityLabel={`Step ${step} of ${LAST}: ${STEPS[step - 1]}`} style={styles.progress}>
      <View style={styles.bars}>
        {STEPS.map((s, i) => (
          <View key={s} style={[styles.bar, i < step && styles.barOn]} />
        ))}
      </View>
      <AppText variant="captionStrong" color={colors.inkSoft}>
        Step {step} of {LAST} · {STEPS[step - 1]}
      </AppText>
    </View>
  );
}

const NEXT_STEPS = [
  'Grihvasu reviews your request',
  'A suitable professional is assigned',
  'A quotation is shared in the app',
  'You accept or decline',
];

/** The guided project brief. Everything is saved in the draft as you go, so leaving and coming back loses nothing. */
function ProjectRequestContent() {
  const { service, room: roomParam } = useLocalSearchParams<{ service?: string; room?: string }>();
  const insets = useSafeAreaInsets();
  const categories = useCategories();
  const detected = useLocation();
  const create = useCreateRequest();

  const list = useMemo(() => categories.data ?? [], [categories.data]);
  const config = useMemo(() => resolveConfig(service, list), [service, list]);
  const brief = useBrief(config?.key ?? service ?? '');
  const days = useMemo(() => dayOptions(), []);

  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<StepErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const key = config?.key;
  // Arriving from a room page preselects that room once, without overwriting a choice the customer already made.
  useEffect(() => {
    if (key !== FULL_HOME_KEY || !roomParam) return;
    const category = list.find((c) => String(c.id) === roomParam && c.serviceGroup === 'HOME_PROJECT');
    const rooms = config?.questions.find((q) => q.id === 'rooms');
    const option = rooms && 'options' in rooms ? rooms.options.find((o) => o.label === category?.name) : undefined;
    if (option && !briefStore.get(key).answers.rooms) briefStore.answer(key, 'rooms', [option.id]);
  }, [key, roomParam, list, config]);

  const detectedPlace = detected.status === 'ready' ? detected.label : '';
  const place = brief.location ?? detectedPlace;

  if (!config) {
    const loading = service !== FULL_HOME_KEY && categories.loading && !categories.data;
    return (
      <View style={[styles.root, styles.pad, { paddingTop: insets.top + 24 }]}>
        {loading ? (
          <>
            <Skeleton height={28} width="50%" />
            <Skeleton height={140} />
          </>
        ) : categories.error && !categories.data ? (
          <ErrorState error={categories.error} onRetry={categories.reload} />
        ) : (
          <>
            <AppText variant="h2">That service is not available</AppText>
            <Button label="Browse services" onPress={() => router.replace('/services')} />
          </>
        )}
      </View>
    );
  }

  const patch = (p: Parameters<typeof briefStore.patch>[1]) => briefStore.patch(config.key, p);
  const designs = designsById(brief.designs);

  const goBack = () => {
    setErrors({});
    setFormError(null);
    if (step === 1) {
      if (router.canGoBack()) router.back();
      else router.replace('/services');
    } else setStep(step - 1);
  };

  const next = () => {
    const found = validateStep(step, config, brief, place);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length) return;
    setStep(step + 1);
  };

  const addFiles = async (kind: 'photos' | 'floorPlans') => {
    setPhotoError(null);
    const max = kind === 'photos' ? MAX_PHOTOS : MAX_FLOOR_PLANS;
    const result = await pickPhotos(max - brief[kind].length);
    if (result.status === 'denied') setPhotoError('Allow photo access in your settings to attach pictures.');
    if (result.status === 'picked') patch({ [kind]: [...brief[kind], ...result.uris].slice(0, max) });
  };

  const submit = async () => {
    for (const s of [1, 2, 3]) {
      const found = validateStep(s, config, brief, place);
      if (Object.keys(found).length) {
        setErrors(found);
        setStep(s);
        return;
      }
    }
    setBusy(true);
    setFormError(null);
    try {
      let uploaded: { floorPlans: string[]; photos: string[] };
      try {
        const [floorPlans, photos] = await Promise.all([
          Promise.all(brief.floorPlans.map((uri) => uploadService.uploadInspiration(uri))),
          Promise.all(brief.photos.map((uri) => uploadService.uploadInspiration(uri))),
        ]);
        uploaded = { floorPlans, photos };
      } catch {
        setFormError('A photo could not be uploaded. Check your connection, or remove the photo and try again.');
        setStep(4);
        return;
      }
      const booking = await createWithDesignFallback(create.mutateAsync, toProjectRequest(config, brief, place, resolveCategoryId(config, brief, list), uploaded));
      briefStore.clear(config.key);
      router.replace({ pathname: '/request/[id]', params: { id: String(booking.id) } });
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const visitLabel =
    brief.dayOffset !== null && brief.slot
      ? new Date(scheduledAtFor(brief.dayOffset, brief.slot)).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
      : '';

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.top}>
          <Pressable style={styles.back} onPress={goBack} accessibilityRole="button" accessibilityLabel={step === 1 ? 'Close' : 'Previous step'}>
            <Feather name={step === 1 ? 'x' : 'arrow-left'} size={22} color={colors.ink} />
          </Pressable>
          <View style={styles.flex}>
            <AppText variant="eyebrow" color={colors.clay}>
              Project request
            </AppText>
            <AppText variant="h2" accessibilityRole="header" numberOfLines={1}>
              {config.name}
            </AppText>
          </View>
        </View>
        <Progress step={step} />

        {step === 1 ? (
          <View style={styles.stack}>
            <AppText variant="body" color={colors.inkSoft}>
              Tell us what the work involves. You can change any answer later.
            </AppText>
            {config.safetyNotice ? <SafetyNotice text={config.safetyNotice} flush /> : null}
            <ServiceConfigurator config={config} answers={brief.answers} roomWork={brief.roomWork} brief={brief} onAnswer={(q, v) => briefStore.answer(config.key, q, v)} error={errors.requirements} />
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.stack}>
            <Group title="Property type">
              <View style={styles.chips}>
                {PROPERTY_TYPES.map((p) => (
                  <Chip key={p.id} label={p.label} selected={brief.propertyType === p.id} onPress={() => patch({ propertyType: brief.propertyType === p.id ? null : p.id })} />
                ))}
              </View>
            </Group>
            <Group title="Approximate area" hint={`${config.areaHint}. Optional.`}>
              <TextField label="Area in sq ft" value={brief.area} onChangeText={(t) => patch({ area: t.replace(/[^0-9]/g, '') })} keyboardType="number-pad" maxLength={6} />
            </Group>
            <Group title="Where is the work?" error={errors.location}>
              <TextField label="Area and city" value={place} onChangeText={(t) => patch({ location: t })} maxLength={LOCATION_MAX} autoComplete="street-address" />
            </Group>
            <Group title="Current condition" hint="Optional.">
              <View style={styles.chips}>
                {CONDITIONS.map((c) => (
                  <Chip key={c.id} label={c.label} selected={brief.condition === c.id} onPress={() => patch({ condition: brief.condition === c.id ? null : c.id })} />
                ))}
              </View>
            </Group>
          </View>
        ) : null}

        {step === 3 ? (
          <View style={styles.stack}>
            <Group title="Budget" hint="Optional. It helps Grihvasu match the right professional. It is not a quotation.">
              <View style={styles.chips}>
                {BUDGETS.map((b) => (
                  <Chip key={b.id} label={b.label} selected={brief.budgetId === b.id} onPress={() => patch({ budgetId: brief.budgetId === b.id ? null : b.id })} />
                ))}
              </View>
            </Group>
            <Group title="When would you like to start?" hint="Optional.">
              <View style={styles.chips}>
                {TIMELINES.map((t) => (
                  <Chip key={t.value} label={t.label} selected={brief.timeline === t.value} onPress={() => patch({ timeline: brief.timeline === t.value ? null : t.value })} />
                ))}
              </View>
            </Group>
            <Group title="When can we visit?" hint="A professional visits the site to understand the work before quoting." error={errors.when}>
              <View style={styles.chips}>
                {days.map((d) => (
                  <Chip key={d.offset} label={`${d.label} ${d.hint}`} selected={brief.dayOffset === d.offset} onPress={() => patch({ dayOffset: d.offset })} />
                ))}
              </View>
              <View style={styles.chips}>
                {SLOTS.map((s) => (
                  <Chip key={s.id} label={`${s.label} · ${s.hint}`} selected={brief.slot === s.id} onPress={() => patch({ slot: s.id })} />
                ))}
              </View>
            </Group>
          </View>
        ) : null}

        {step === 4 ? (
          <View style={styles.stack}>
            <Group title="Designs you liked" hint="Pick designs on the service page with “Use as inspiration”.">
              {designs.length ? (
                <View style={styles.thumbs}>
                  {designs.map((d) => (
                    <View key={d.id} style={styles.thumb}>
                      {d.image ? (
                        <RemoteImage src={d.image} width={96} height={96} style={styles.thumbImg} />
                      ) : (
                        <View style={styles.thumbText}>
                          <AppText variant="caption" color={colors.forestDeep} numberOfLines={4}>
                            {d.title}
                          </AppText>
                        </View>
                      )}
                      <Pressable style={styles.remove} onPress={() => briefStore.toggleDesign(config.key, d.id)} accessibilityRole="button" accessibilityLabel={`Remove ${d.title}`}>
                        <Feather name="x" size={14} color={colors.white} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : (
                <AppText variant="caption" color={colors.inkMuted}>
                  No designs attached.
                </AppText>
              )}
            </Group>
            {config.floorPlan ? (
              <Group title="Floor plan" hint={`Optional. Up to ${MAX_FLOOR_PLANS} images of your floor plan or layout.`}>
                <View style={styles.thumbs}>
                  {brief.floorPlans.map((uri) => (
                    <View key={uri} style={styles.thumb}>
                      <RemoteImage src={uri} width={96} height={96} style={styles.thumbImg} />
                      <Pressable style={styles.remove} onPress={() => patch({ floorPlans: brief.floorPlans.filter((p) => p !== uri) })} accessibilityRole="button" accessibilityLabel="Remove floor plan">
                        <Feather name="x" size={14} color={colors.white} />
                      </Pressable>
                    </View>
                  ))}
                </View>
                {brief.floorPlans.length < MAX_FLOOR_PLANS ? <Button label="Add floor plan" variant="quiet" onPress={() => addFiles('floorPlans')} /> : null}
              </Group>
            ) : null}
            <Group title="Photos of your space" hint={config.photoHint ?? `Optional. Up to ${MAX_PHOTOS} photos of how the rooms look now. Videos are not supported yet.`} error={photoError ?? undefined}>
              <View style={styles.thumbs}>
                {brief.photos.map((uri) => (
                  <View key={uri} style={styles.thumb}>
                    <RemoteImage src={uri} width={96} height={96} style={styles.thumbImg} />
                    <Pressable style={styles.remove} onPress={() => patch({ photos: brief.photos.filter((p) => p !== uri) })} accessibilityRole="button" accessibilityLabel="Remove photo">
                      <Feather name="x" size={14} color={colors.white} />
                    </Pressable>
                  </View>
                ))}
              </View>
              {brief.photos.length < MAX_PHOTOS ? <Button label="Add photos" variant="quiet" onPress={() => addFiles('photos')} /> : null}
            </Group>
            <Group title="Anything else?" hint="Optional.">
              <TextInput
                value={brief.extra}
                onChangeText={(t) => patch({ extra: t })}
                multiline
                textAlignVertical="top"
                maxLength={EXTRA_LIMIT}
                placeholder="Access timings, building rules, things to avoid"
                placeholderTextColor={colors.inkMuted}
                accessibilityLabel="Additional instructions"
                style={styles.textarea}
              />
              <AppText variant="caption" color={colors.inkMuted} style={styles.count}>
                {brief.extra.length}/{EXTRA_LIMIT}
              </AppText>
            </Group>
          </View>
        ) : null}

        {step === 5 ? (
          <View style={styles.stack}>
            <AppText variant="body" color={colors.inkSoft}>
              Check your request. Tap Edit to change anything.
            </AppText>
            <View style={styles.review}>
              {[
                ...summaryLines(config, brief),
                { step: 2 as const, label: 'Location', value: place },
                ...(visitLabel ? [{ step: 3 as const, label: 'Site visit', value: visitLabel }] : []),
              ].map((l) => (
                <View key={`${l.step}-${l.label}`} style={styles.line}>
                  <View style={styles.flex}>
                    <AppText variant="caption" color={colors.inkSoft}>
                      {l.label}
                    </AppText>
                    <AppText variant="bodyStrong">{l.value}</AppText>
                  </View>
                  <Pressable style={styles.edit} onPress={() => setStep(l.step)} accessibilityRole="button" accessibilityLabel={`Edit ${l.label}`}>
                    <AppText variant="captionStrong" color={colors.forest}>
                      Edit
                    </AppText>
                  </Pressable>
                </View>
              ))}
            </View>

            <View style={styles.next}>
              <AppText variant="h3">What happens next</AppText>
              {NEXT_STEPS.map((t, i) => (
                <View key={t} style={styles.nextRow}>
                  <View style={styles.nextNum}>
                    <AppText variant="captionStrong" color={colors.white}>
                      {i + 1}
                    </AppText>
                  </View>
                  <AppText variant="body" style={styles.flex}>
                    {t}
                  </AppText>
                </View>
              ))}
              <AppText variant="caption" color={colors.inkSoft}>
                Sending a request is free and does not commit you to anything. You choose after you see the quotation.
              </AppText>
            </View>
          </View>
        ) : null}

        {formError ? (
          <AppText variant="bodyStrong" color={colors.danger} accessibilityRole="alert">
            {formError}
          </AppText>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 10 }]}>
        {step > 1 ? (
          <View style={styles.footBack}>
            <Button label="Back" variant="quiet" onPress={goBack} />
          </View>
        ) : null}
        <View style={styles.footMain}>
          {step < LAST ? <Button label="Continue" onPress={next} /> : <Button label="Send request" loading={busy} onPress={submit} />}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

export default function ProjectRequestScreen() {
  const { service, room } = useLocalSearchParams<{ service?: string; room?: string }>();
  return (
    <RequireSession next={`/request/new?service=${service ?? ''}${room ? `&room=${room}` : ''}`}>
      <ProjectRequestContent />
    </RequireSession>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  pad: { padding: screenGutter, gap: 12 },
  flex: { flex: 1 },
  content: { paddingHorizontal: screenGutter, gap: 18 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  progress: { gap: 8 },
  bars: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  barOn: { backgroundColor: colors.forest },
  stack: { gap: 22 },
  group: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumb: { width: 96, height: 96, borderRadius: radius.md, overflow: 'hidden' },
  thumbImg: { width: 96, height: 96 },
  thumbText: { width: 96, height: 96, padding: 8, justifyContent: 'center', backgroundColor: colors.forestSoft },
  remove: { position: 'absolute', top: 4, right: 4, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
  textarea: { minHeight: 90, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 14, fontFamily: fonts.sans, fontSize: 15, color: colors.ink },
  count: { textAlign: 'right' },
  review: { borderRadius: radius.lg, backgroundColor: colors.surface, paddingHorizontal: 16 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  edit: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  next: { gap: 10, padding: 16, borderRadius: radius.lg, backgroundColor: colors.forestSoft },
  nextRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  nextNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', gap: 10, paddingTop: 12, paddingHorizontal: screenGutter, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  footBack: { flex: 3 },
  footMain: { flex: 7 },
});

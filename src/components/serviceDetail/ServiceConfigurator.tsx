import { Feather } from '@expo/vector-icons';
import { useMemo, type ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Pressable } from '@/components/ui/Pressable';
import { RemoteImage } from '@/components/ui/RemoteImage';
import type { Answers, Option, Question, ServiceConfig } from '@/content/serviceDetails/types';
import { colors, fonts, radius } from '@/theme';
import type { Brief } from '@/state/briefStore';
import { briefStore } from '@/state/briefStore';
import { cleanNumber, selectedItems, visibleExtras, visibleQuestions } from '@/utils/projectBrief';
import { KitchenLayoutDiagram, hasLayoutDiagram } from './KitchenLayoutDiagram';
import { Swatches } from './Swatches';

import { ItemRequirements } from './ItemRequirements';
import { RoomRequirements, workOptionsFor } from './RoomRequirements';

const CARD_IMG = 96;

interface Props {
  config: ServiceConfig;
  answers: Answers;
  onAnswer: (questionId: string, value: string | string[] | undefined) => void;
  /** Shown under the questions, e.g. "Please answer: ...". */
  error?: string;
  /** Per-room work, for services that collect it (full home). */
  roomWork?: Brief['roomWork'];
  /** The whole draft, for services that configure each item (carpentry). */
  brief?: Brief;
}

function OptionCard({ option, selected, multi, onPress }: { option: Option; selected: boolean; multi: boolean; onPress: () => void }) {
  const visual = !!option.image || hasLayoutDiagram(option.diagram);
  return (
    <Pressable
      onPress={onPress}
      haptic
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={multi ? { checked: selected } : { selected }}
      accessibilityLabel={option.hint ? `${option.label}. ${option.hint}` : option.label}
      style={[styles.card, selected && styles.cardOn, visual ? styles.cardWithImage : null]}
    >
      {option.image ? <RemoteImage src={option.image} width={CARD_IMG * 2} height={CARD_IMG} style={styles.cardImage} /> : null}
      {!option.image && hasLayoutDiagram(option.diagram) ? (
        <View style={[styles.cardImage, styles.diagramBox]}>
          <KitchenLayoutDiagram layout={option.diagram} active={selected} />
        </View>
      ) : null}
      <View style={[styles.cardRow, visual && styles.cardRowVisual]}>
        {option.swatches?.length ? (
          <Swatches colours={option.swatches} />
        ) : option.icon ? (
          <Feather name={option.icon} size={18} color={selected ? colors.forest : colors.inkSoft} />
        ) : null}
        <View style={styles.cardCopy}>
          <AppText variant="captionStrong" color={selected ? colors.forestDeep : colors.ink}>
            {option.label}
          </AppText>
          {option.hint ? (
            <AppText variant="caption" color={colors.inkSoft}>
              {option.hint}
            </AppText>
          ) : null}
        </View>
        <View style={[styles.mark, multi ? styles.markSquare : null, selected && styles.markOn]}>
          {selected ? <Feather name="check" size={12} color={colors.white} /> : null}
        </View>
      </View>
    </Pressable>
  );
}

function Field({ question, value, onChange }: { question: Question; value: string | string[] | undefined; onChange: Props['onAnswer'] }) {
  if (question.kind === 'note') {
    return (
      <View style={styles.note}>
        <Feather name="info" size={16} color={colors.forest} />
        <AppText variant="caption" color={colors.inkSoft} style={styles.noteText}>
          {question.text}
        </AppText>
      </View>
    );
  }
  if (question.kind === 'single' || question.kind === 'multi') {
    const multi = question.kind === 'multi';
    const chosen = Array.isArray(value) ? value : value ? [value] : [];
    const toggle = (id: string) => {
      if (!multi) return onChange(question.id, chosen[0] === id ? undefined : id);
      onChange(question.id, chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id]);
    };
    return (
      <View style={styles.grid} accessibilityRole={multi ? undefined : 'radiogroup'}>
        {question.options.map((o) => (
          <View key={o.id} style={o.image || o.diagram ? styles.cellWide : styles.cell}>
            <OptionCard option={o} selected={chosen.includes(o.id)} multi={multi} onPress={() => toggle(o.id)} />
          </View>
        ))}
      </View>
    );
  }
  const numeric = question.kind === 'number';
  return (
    <View style={styles.inputBox}>
      <TextInput
        value={typeof value === 'string' ? value : ''}
        onChangeText={(t) => onChange(question.id, numeric ? cleanNumber(t) : t)}
        keyboardType={numeric ? 'number-pad' : 'default'}
        multiline={!numeric}
        textAlignVertical="top"
        maxLength={numeric ? 6 : question.maxLength}
        placeholder={question.placeholder}
        placeholderTextColor={colors.inkMuted}
        accessibilityLabel={question.label}
        style={[styles.input, !numeric && styles.inputMulti]}
      />
      {numeric ? (
        <AppText variant="caption" color={colors.inkSoft}>
          {question.unit}
        </AppText>
      ) : null}
    </View>
  );
}

/**
 * Renders a service's questions from its config. Questions that do not apply to the answers so far are hidden, so a
 * customer only sees what is relevant. The same component runs on the service page and in the request form.
 */
export function ServiceConfigurator({ config, answers, onAnswer, error, roomWork = {}, brief }: Props) {
  const questions = useMemo(() => visibleQuestions(config, answers), [config, answers]);
  const sections: { title?: string; items: Question[] }[] = [];
  for (const q of questions) {
    const last = sections[sections.length - 1];
    if (last && last.title === q.group) last.items.push(q);
    else sections.push({ title: q.group, items: [q] });
  }

  return (
    <View style={styles.wrap}>
      {sections.map((s, i) => (
        <Block key={`${s.title ?? 'q'}-${i}`} title={s.title}>
          {s.items.map((q) => (
            <View key={q.id} style={styles.question}>
              <AppText variant="bodyStrong" accessibilityRole="header">
                {q.label}
                {q.required ? ' *' : ''}
              </AppText>
              {q.hint ? (
                <AppText variant="caption" color={colors.inkSoft}>
                  {q.hint}
                </AppText>
              ) : null}
              <Field question={q} value={answers[q.id]} onChange={onAnswer} />
              {config.itemConfig && brief && q.id === config.itemConfig.itemsQuestion ? (
                <ItemRequirements
                  config={config.itemConfig}
                  items={selectedItems(config, answers)}
                  itemWork={brief.itemWork}
                  brief={brief}
                  onChange={(itemId, value) => briefStore.setItemWork(config.key, itemId, value)}
                  onApplyToAll={(sourceId) => {
                    const source = brief.itemWork[sourceId]?.extras ?? [];
                    for (const target of selectedItems(config, answers)) {
                      const spec = config.itemConfig!.specs[target.id];
                      const allowed = new Set((spec ? visibleExtras(config.itemConfig!, spec, answers) : []).map((e) => e.id));
                      briefStore.setItemWork(config.key, target.id, { extras: source.filter((id) => allowed.has(id)) });
                    }
                  }}
                />
              ) : null}
              {config.roomWork && q.id === config.roomWork.roomsQuestion && 'options' in q ? (
                <RoomRequirements
                  config={config.roomWork}
                  rooms={q.options.filter((o) => (Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : []).includes(o.id))}
                  roomWork={roomWork}
                  onChange={(roomId, value) => briefStore.setRoomWork(config.key, roomId, value)}
                  onApplyToAll={(roomId) => {
                    const chosen = Array.isArray(answers[q.id]) ? (answers[q.id] as string[]) : [];
                    const source = roomWork[roomId]?.work ?? [];
                    for (const target of chosen) {
                      const allowed = workOptionsFor(config.roomWork!, target).map((o) => o.id);
                      briefStore.applyWorkToRooms(config.key, [target], source.filter((id) => allowed.includes(id)));
                    }
                  }}
                />
              ) : null}
            </View>
          ))}
        </Block>
      ))}
      {error ? (
        <AppText variant="bodyStrong" color={colors.danger} accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

function Block({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={styles.block}>
      {title ? (
        <AppText variant="eyebrow" color={colors.clay}>
          {title}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 20 },
  block: { gap: 16 },
  question: { gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { flexGrow: 1, flexBasis: '47%', minWidth: 140 },
  cellWide: { flexGrow: 1, flexBasis: '47%', minWidth: 150 },
  card: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 12, overflow: 'hidden' },
  cardWithImage: { padding: 0 },
  cardOn: { borderColor: colors.forest, backgroundColor: colors.forestSoft },
  cardImage: { width: '100%', height: CARD_IMG },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 0 },
  cardRowVisual: { padding: 12 },
  diagramBox: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.forestSoft },
  cardCopy: { flex: 1, gap: 2 },
  mark: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  markSquare: { borderRadius: 6 },
  markOn: { backgroundColor: colors.forest, borderColor: colors.forest },
  note: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: colors.forestSoft },
  noteText: { flex: 1 },
  inputBox: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, paddingHorizontal: 14 },
  input: { flex: 1, minHeight: 48, fontFamily: fonts.sans, fontSize: 15, color: colors.ink },
  inputMulti: { minHeight: 76, paddingTop: 12, paddingBottom: 12 },
});

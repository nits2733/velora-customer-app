import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Pressable } from '@/components/ui/Pressable';
import { Swatches } from './Swatches';
import type { ItemConfig, ItemSpec, Option } from '@/content/serviceDetails/types';
import { emptyItem, type Brief, type ItemEntry, type LengthUnit } from '@/state/briefStore';
import { colors, fonts, radius } from '@/theme';
import { cleanNumber, itemLabel, visibleExtras } from '@/utils/projectBrief';

const UNITS: LengthUnit[] = ['ft', 'in', 'cm'];
const NOTE_MAX = 300;

interface Props {
  config: ItemConfig;
  /** The items the customer picked. */
  items: Option[];
  itemWork: Brief['itemWork'];
  brief: Brief;
  onChange: (itemId: string, value: Partial<ItemEntry>) => void;
  /** Gives every other chosen item the extras of this one. */
  onApplyToAll?: (itemId: string) => void;
}

/** A selectable card with an optional icon and a one-line explanation. */
function ChoiceCard({ option, selected, multi, onPress }: { option: Option; selected: boolean; multi?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      haptic
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={multi ? { checked: selected } : { selected }}
      accessibilityLabel={option.hint ? `${option.label}. ${option.hint}` : option.label}
      style={[styles.choice, selected && styles.choiceOn]}
    >
      {option.icon ? (
        <View style={[styles.choiceIcon, selected && styles.choiceIconOn]}>
          <Feather name={option.icon} size={16} color={selected ? colors.white : colors.forest} />
        </View>
      ) : null}
      {option.swatches?.length ? <Swatches colours={option.swatches} /> : null}
      <View style={styles.flex}>
        <AppText variant="captionStrong" color={selected ? colors.forestDeep : colors.ink}>
          {option.label}
        </AppText>
        {option.hint ? (
          <AppText variant="caption" color={colors.inkSoft}>
            {option.hint}
          </AppText>
        ) : null}
      </View>
      <View style={[styles.mark, selected && styles.markOn]}>{selected ? <Feather name="check" size={12} color={colors.white} /> : null}</View>
    </Pressable>
  );
}

function Label({ children, hint }: { children: string; hint?: string }) {
  return (
    <View style={styles.label}>
      <AppText variant="bodyStrong">{children}</AppText>
      {hint ? (
        <AppText variant="caption" color={colors.inkSoft}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

function Dimension({ label, value, unit, disabled, onChange }: { label: string; value: string; unit: string; disabled: boolean; onChange: (v: string) => void }) {
  return (
    <View style={styles.dim}>
      <AppText variant="caption" color={colors.inkSoft}>
        {label}
      </AppText>
      <View style={[styles.dimBox, disabled && styles.dimOff]}>
        <TextInput
          value={value}
          onChangeText={(t) => onChange(cleanNumber(t).slice(0, 6))}
          editable={!disabled}
          keyboardType="decimal-pad"
          accessibilityLabel={`${label} in ${unit}`}
          placeholder="0"
          placeholderTextColor={colors.inkMuted}
          style={styles.dimInput}
        />
        <AppText variant="caption" color={colors.inkMuted}>
          {unit}
        </AppText>
      </View>
    </View>
  );
}

function ItemCard({ item, spec, cfg, entry, label, expanded, extras, canCopy, onCopy, onToggle, onChange }: {
  item: Option;
  spec: ItemSpec;
  cfg: ItemConfig;
  entry: ItemEntry;
  label: string;
  expanded: boolean;
  /** The extras offered right now, after service-level answers are applied. */
  extras: Option[];
  canCopy: boolean;
  onCopy: () => void;
  onToggle: () => void;
  onChange: (value: Partial<ItemEntry>) => void;
}) {
  const materials = cfg.materials.filter((m) => spec.materials.includes(m.id));
  const finishes = cfg.finishes.filter((f) => spec.finishes.includes(f.id));
  const offeredIds = new Set(extras.map((e) => e.id));
  const hasExtras = entry.extras.some((id) => offeredIds.has(id));
  const done = spec.repair || spec.types.length === 0 ? hasExtras || !!entry.note.trim() : !!entry.type;
  const exclusive = spec.exclusiveExtras ?? [];
  const toggleExtra = (id: string) => {
    if (entry.extras.includes(id)) return onChange({ extras: entry.extras.filter((e) => e !== id) });
    // "No lighting changes" and "Need advice" stand alone; picking anything else clears them, and the reverse.
    onChange({ extras: exclusive.includes(id) ? [id] : [...entry.extras.filter((e) => !exclusive.includes(e)), id] });
  };
  const labels = spec.dimensionLabels ?? { width: 'Width', height: 'Height', depth: 'Depth' };

  return (
    <View style={[styles.card, expanded && styles.cardOpen]}>
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded }} accessibilityLabel={`${label}. ${done ? 'Details added' : 'Choose the details'}`} style={styles.head}>
        <View style={styles.flex}>
          <AppText variant="h3">{label}</AppText>
          <AppText variant="caption" color={done ? colors.forestDeep : colors.inkMuted}>
            {done ? (spec.repair ? 'Repair details added' : (spec.types.find((t) => t.id === entry.type)?.label ?? 'Details added')) : spec.optional ? 'Optional. Tap to choose colours' : 'Choose the details'}
          </AppText>
        </View>
        <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={20} color={colors.inkSoft} />
      </Pressable>

      {expanded ? (
        <View style={styles.body}>
          {spec.notice ? (
            <View style={styles.notice}>
              <Feather name="info" size={16} color={colors.forest} />
              <AppText variant="caption" color={colors.inkSoft} style={styles.flex}>
                {spec.notice}
              </AppText>
            </View>
          ) : null}

          {spec.types.length ? (
            <View style={styles.block}>
              <Label>{spec.typeLabel}</Label>
              <View style={styles.cards}>
                {spec.types.map((t) => (
                  <View key={t.id} style={styles.cell}>
                    <ChoiceCard option={t} selected={entry.type === t.id} onPress={() => onChange({ type: entry.type === t.id ? null : t.id })} />
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View style={[styles.block, extras.length === 0 && styles.hidden]}>
            <Label>{spec.extrasLabel}</Label>
            {spec.extrasAsCards ? (
              <View style={styles.cards}>
                {extras.map((e) => (
                  <View key={e.id} style={styles.cell}>
                    <ChoiceCard option={e} multi selected={entry.extras.includes(e.id)} onPress={() => toggleExtra(e.id)} />
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.chips}>
                {extras.map((e) => (
                  <Chip key={e.id} label={e.label} selected={entry.extras.includes(e.id)} onPress={() => toggleExtra(e.id)} />
                ))}
              </View>
            )}
          </View>

          {materials.length ? (
            <View style={styles.block}>
              <Label hint="Only materials that suit this piece are shown.">Choose your material</Label>
              <View style={styles.cards}>
                {materials.map((m) => (
                  <View key={m.id} style={styles.cell}>
                    <ChoiceCard option={m} selected={entry.material === m.id} onPress={() => onChange({ material: entry.material === m.id ? null : m.id })} />
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {finishes.length ? (
            <View style={styles.block}>
              <Label>Choose your finish</Label>
              <View style={styles.cards}>
                {finishes.map((f) => (
                  <View key={f.id} style={styles.cell}>
                    <ChoiceCard option={f} selected={entry.finish === f.id} onPress={() => onChange({ finish: entry.finish === f.id ? null : f.id })} />
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {(spec.choices ?? []).map((c) => (
            <View key={c.id} style={styles.block}>
              <Label>{c.label}</Label>
              <View style={styles.chips}>
                {c.options.map((o) => (
                  <Chip key={o.id} label={o.label} selected={entry.choices[c.id] === o.id} onPress={() => onChange({ choices: { ...entry.choices, [c.id]: entry.choices[c.id] === o.id ? '' : o.id } })} />
                ))}
              </View>
            </View>
          ))}

          {spec.dimensions ? (
            <View style={styles.block}>
              <Label hint="Approximate is fine. The professional confirms the size when measuring.">Approximate size</Label>
              <View style={styles.chips}>
                {UNITS.map((u) => (
                  <Chip key={u} label={u === 'ft' ? 'Feet' : u === 'in' ? 'Inches' : 'Centimetres'} selected={entry.unit === u} onPress={() => onChange({ unit: u })} />
                ))}
              </View>
              <View style={styles.dims}>
                <Dimension label={labels.width} value={entry.width} unit={entry.unit} disabled={entry.sizeUnsure} onChange={(v) => onChange({ width: v })} />
                <Dimension label={labels.height} value={entry.height} unit={entry.unit} disabled={entry.sizeUnsure} onChange={(v) => onChange({ height: v })} />
                <Dimension label={labels.depth} value={entry.depth} unit={entry.unit} disabled={entry.sizeUnsure} onChange={(v) => onChange({ depth: v })} />
              </View>
              <View style={styles.chips}>
                <Chip label="Not sure yet" selected={entry.sizeUnsure} onPress={() => onChange({ sizeUnsure: !entry.sizeUnsure })} />
              </View>
              {spec.noQuantity ? null : (
              <View style={styles.qtyRow}>
                <AppText variant="bodyStrong">Quantity</AppText>
                <View style={styles.qtyBox}>
                  <Pressable style={styles.qtyBtn} onPress={() => onChange({ quantity: String(Math.max(1, (Number(entry.quantity) || 1) - 1)) })} accessibilityRole="button" accessibilityLabel="Decrease quantity">
                    <Feather name="minus" size={16} color={colors.ink} />
                  </Pressable>
                  <AppText variant="bodyStrong" style={styles.qty} accessibilityLabel={`Quantity ${entry.quantity}`}>
                    {entry.quantity}
                  </AppText>
                  <Pressable style={styles.qtyBtn} onPress={() => onChange({ quantity: String(Math.min(20, (Number(entry.quantity) || 1) + 1)) })} accessibilityRole="button" accessibilityLabel="Increase quantity">
                    <Feather name="plus" size={16} color={colors.ink} />
                  </Pressable>
                </View>
              </View>
              )}
            </View>
          ) : null}

          {spec.noRoom ? null : (
          <View style={styles.block}>
            <Label>{spec.repair ? 'Where is it?' : 'Where will it go?'}</Label>
            <View style={styles.chips}>
              {cfg.rooms.map((r) => (
                <Chip key={r.id} label={r.label} selected={entry.room === r.id} onPress={() => onChange({ room: entry.room === r.id ? null : r.id })} />
              ))}
            </View>
          </View>
          )}

          {canCopy && hasExtras ? <Button label={spec.copyLabel ?? 'Use this work for all selected rooms'} variant="quiet" onPress={onCopy} /> : null}

          <TextInput
            value={entry.note}
            onChangeText={(note) => onChange({ note })}
            multiline
            textAlignVertical="top"
            maxLength={NOTE_MAX}
            placeholder={spec.repair ? 'Describe the item and the problem' : `Anything specific for the ${item.label.toLowerCase()}?`}
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel={`Specific requirements for ${item.label}`}
            style={styles.note}
          />
        </View>
      ) : null}
    </View>
  );
}

/**
 * One expandable card per chosen item, so "a sliding wardrobe, 8 x 9 ft, plywood with laminate and internal drawers"
 * is captured exactly. Materials and finishes offered depend on the item.
 */
export function ItemRequirements({ config, items, itemWork, brief, onChange, onApplyToAll }: Props) {
  const [open, setOpen] = useState<Record<string, boolean>>({});
  if (!items.length) return null;
  const firstOpen = items.find((i) => !itemWork[i.id]?.type && !itemWork[i.id]?.extras.length)?.id;

  return (
    <View style={styles.wrap}>
      <AppText variant="bodyStrong" accessibilityRole="header">
        {(config.heading ?? 'Tell us more about each item') + ' *'}
      </AppText>
      {items.map((item) => {
        const spec = config.specs[item.id];
        if (!spec) return null;
        return (
          <ItemCard
            key={item.id}
            item={item}
            spec={spec}
            cfg={config}
            entry={itemWork[item.id] ?? emptyItem()}
            label={itemLabel(item, brief)}
            extras={visibleExtras(config, spec, brief.answers)}
            canCopy={!!spec.copyExtras && items.length > 1 && !!onApplyToAll}
            onCopy={() => onApplyToAll?.(item.id)}
            expanded={open[item.id] ?? item.id === firstOpen}
            onToggle={() => setOpen({ ...open, [item.id]: !(open[item.id] ?? item.id === firstOpen) })}
            onChange={(value) => onChange(item.id, value)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  flex: { flex: 1 },
  card: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden' },
  cardOpen: { borderColor: colors.forest },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, minHeight: 60 },
  body: { gap: 20, paddingHorizontal: 14, paddingBottom: 16 },
  block: { gap: 8 },
  hidden: { display: 'none' },
  label: { gap: 2 },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { flexGrow: 1, flexBasis: '47%', minWidth: 140 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, padding: 10, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white },
  choiceOn: { borderColor: colors.forest, backgroundColor: colors.forestSoft },
  choiceIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.forestSoft, alignItems: 'center', justifyContent: 'center' },
  choiceIconOn: { backgroundColor: colors.forest },
  mark: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  markOn: { backgroundColor: colors.forest, borderColor: colors.forest },
  chips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  dims: { flexDirection: 'row', gap: 8 },
  dim: { flex: 1, gap: 4 },
  dimBox: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, paddingHorizontal: 10 },
  dimOff: { opacity: 0.4 },
  dimInput: { flex: 1, minWidth: 0, fontFamily: fonts.sans, fontSize: 15, color: colors.ink },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  qtyBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  qtyBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  qty: { minWidth: 32, textAlign: 'center' },
  notice: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.md, backgroundColor: colors.forestSoft },
  note: { minHeight: 64, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, padding: 12, fontFamily: fonts.sans, fontSize: 14, color: colors.ink },
});

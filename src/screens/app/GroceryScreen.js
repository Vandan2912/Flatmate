// Shared grocery & kitchen list. Add items to a category, check them off when
// bought, toggle a restock reminder for recurring items, remove items.
import React, { useMemo, useState } from 'react';
import { View, SectionList, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { Screen, AppText, Input, Chip, EmptyState, Loading, withAlpha } from '../../components/ui';
import { useSession } from '../../store/session';
import { useGroceries } from '../../utils/useHouseholdData';
import { GROCERY_CATEGORIES } from '../../constants';
import {
  addGroceryItem,
  toggleChecked,
  toggleRecurring,
  removeGroceryItem,
} from '../../services/grocery';

export default function GroceryScreen() {
  const { colors, spacing } = useTheme();
  const { household } = useSession();
  const { data: items, loading } = useGroceries();
  const [newItem, setNewItem] = useState('');
  const [category, setCategory] = useState(GROCERY_CATEGORIES[0]);
  const [showChecked, setShowChecked] = useState(true);

  const sections = useMemo(() => {
    const filtered = showChecked ? items : items.filter((i) => !i.checked);
    const byCat = {};
    for (const i of filtered) (byCat[i.category] = byCat[i.category] || []).push(i);
    // preserve the canonical category order, then any extras
    const order = [...GROCERY_CATEGORIES, ...Object.keys(byCat).filter((c) => !GROCERY_CATEGORIES.includes(c))];
    return order
      .filter((c) => byCat[c]?.length)
      .map((c) => ({
        title: c,
        data: byCat[c].sort((a, b) => Number(a.checked) - Number(b.checked)),
      }));
  }, [items, showChecked]);

  const remaining = items.filter((i) => !i.checked).length;

  const add = async () => {
    if (!newItem.trim()) return;
    await addGroceryItem(household.id, { name: newItem, category });
    setNewItem('');
  };

  if (loading)
    return (
      <Screen>
        <SafeAreaView style={{ flex: 1 }}>
          <Loading label="Loading groceries…" />
        </SafeAreaView>
      </Screen>
    );

  return (
    <Screen>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {/* Header */}
          <View style={{ paddingHorizontal: 18, paddingTop: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <View>
                <AppText style={{ fontSize: 20, fontFamily: 'PlusJakartaSans_800ExtraBold', letterSpacing: -0.4 }}>
                  Grocery
                </AppText>
                <AppText variant="small" style={{ marginTop: 2 }}>
                  {remaining} to buy · shared
                </AppText>
              </View>
              <TouchableOpacity
                onPress={() => setShowChecked((v) => !v)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: withAlpha(colors.grocery, 0.16),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name={showChecked ? 'eye-off-outline' : 'add'} size={20} color={colors.grocery} />
              </TouchableOpacity>
            </View>

            {/* Add row */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Input
                  placeholder="Add an item…"
                  value={newItem}
                  onChangeText={setNewItem}
                  onSubmitEditing={add}
                  returnKeyType="done"
                  style={{ marginBottom: 0 }}
                />
              </View>
              <TouchableOpacity
                onPress={add}
                style={{
                  marginLeft: spacing.sm,
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  backgroundColor: colors.grocery,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="add" size={26} color="#0E1016" />
              </TouchableOpacity>
            </View>
            {/* Category picker for new item */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm }}>
              {GROCERY_CATEGORIES.map((c) => (
                <Chip key={c} label={c} active={category === c} color={colors.grocery} onPress={() => setCategory(c)} />
              ))}
            </View>
          </View>

          <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 14, paddingBottom: 40 }}
            stickySectionHeadersEnabled={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <EmptyState
                icon={<Ionicons name="cart-outline" size={44} color={colors.textFaint} />}
                title="List is empty"
                subtitle="Add items above to start your shared shopping list."
              />
            }
            renderSectionHeader={({ section }) => (
              <AppText
                variant="tiny"
                color={colors.grocery}
                style={{ marginTop: 4, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}
              >
                {section.title}
              </AppText>
            )}
            renderItem={({ item }) => <GroceryRow item={item} />}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Screen>
  );
}

function GroceryRow({ item }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingVertical: 11,
        paddingHorizontal: 12,
        marginBottom: 8,
      }}
    >
      <TouchableOpacity
        onPress={() => toggleChecked(item.id, item.checked)}
        hitSlop={8}
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: item.checked ? colors.grocery : 'transparent',
          borderWidth: item.checked ? 0 : 2,
          borderColor: colors.textFaint,
        }}
      >
        {item.checked && <Ionicons name="checkmark" size={13} color="#0E1016" />}
      </TouchableOpacity>
      <AppText
        variant="small"
        style={{
          flex: 1,
          fontFamily: item.checked ? undefined : 'PlusJakartaSans_600SemiBold',
          textDecorationLine: item.checked ? 'line-through' : 'none',
          color: item.checked ? colors.textMuted : colors.text,
        }}
      >
        {item.name}
      </AppText>

      {/* Restock reminder toggle */}
      <TouchableOpacity
        onPress={() => toggleRecurring(item.id, item.isRecurring)}
        hitSlop={8}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          backgroundColor: item.isRecurring ? withAlpha(colors.grocery, 0.16) : 'transparent',
          paddingVertical: item.isRecurring ? 3 : 0,
          paddingHorizontal: item.isRecurring ? 8 : 0,
          borderRadius: 999,
        }}
      >
        <Ionicons
          name={item.isRecurring ? 'repeat' : 'repeat-outline'}
          size={item.isRecurring ? 11 : 18}
          color={item.isRecurring ? colors.grocery : colors.textFaint}
        />
        {item.isRecurring && (
          <AppText style={{ fontSize: 10, fontFamily: 'PlusJakartaSans_700Bold', color: colors.grocery }}>
            {item.checked ? 'resets' : 'weekly'}
          </AppText>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => removeGroceryItem(item.id)} hitSlop={8}>
        <Ionicons name="close" size={20} color={colors.textFaint} />
      </TouchableOpacity>
    </View>
  );
}

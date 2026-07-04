import React, { useCallback, useState, useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, TextInput } from 'react-native';
import { Friend } from '../../types/friend';
import { User } from '../../types/auth';
import { InvitableContact, RegisteredContact } from '../../hooks/useFriends';
import { colors, spacing } from '../../constants/theme';
import { Header } from '../home/Header';
import { FriendCard } from '../home/FriendCard';
import { AllContactCard } from '../home/AllContactCard';
import { ScanningBanner } from '../home/ScanningBanner';
import { EmptyState } from '../shared/EmptyState';
import { Button } from '../shared/Button';
import { FaceMatchingProgress } from '../../hooks/useFaceMatching';

interface HomeScreenProps {
  friends: Friend[];
  user: User;
  notificationMessages: Record<string, string>;
  notificationVisibility: Record<string, boolean>;
  faceMatchingProgress: FaceMatchingProgress;
  faceMatchingInProgress: boolean;
  getMemoryPhoto: (friendId: string) => string;
  onNotifyPress: (friend: Friend) => void;
  onChatPress: (friend: Friend) => void;
  onProfilePress: (friend: Friend) => void;
  onToggleNotification: (friendId: string) => void;
  onLogout: () => void;
  onProfilePhotoPress: () => void;
  onSyncContacts?: () => Promise<number>;
  isSyncing?: boolean;
  invitableContacts?: InvitableContact[];
  onInviteContact?: (contact: InvitableContact) => void;
  registeredContacts?: RegisteredContact[];
  onChatFromContact?: (contact: RegisteredContact) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  friends,
  user,
  notificationMessages,
  notificationVisibility,
  faceMatchingProgress,
  getMemoryPhoto,
  onNotifyPress,
  onChatPress,
  onProfilePress,
  onToggleNotification,
  onLogout,
  onProfilePhotoPress,
  onSyncContacts,
  isSyncing = false,
  invitableContacts = [],
  onInviteContact,
  registeredContacts = [],
  onChatFromContact,
}) => {
  const [showAllContacts, setShowAllContacts] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.toLowerCase().trim();

  const filteredFriends = useMemo(
    () =>
      normalizedQuery
        ? friends.filter((f) => f.name.toLowerCase().includes(normalizedQuery))
        : friends,
    [friends, normalizedQuery],
  );

  const allContactsList = useMemo(() => {
    const list: (RegisteredContact | InvitableContact)[] = [
      ...registeredContacts,
      ...invitableContacts,
    ];
    const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (!normalizedQuery) return sorted;
    return sorted.filter((c) => c.name.toLowerCase().includes(normalizedQuery));
  }, [registeredContacts, invitableContacts, normalizedQuery]);

  const renderFriend = useCallback(
    ({ item }: { item: Friend }) => (
      <FriendCard
        friend={item}
        onNotifyPress={onNotifyPress}
        onChatPress={onChatPress}
        onProfilePress={onProfilePress}
        notificationMessage={notificationMessages[item.id] || ''}
        memoryPhoto={getMemoryPhoto(item.id)}
        isNotificationVisible={notificationVisibility[item.id] || false}
        onToggleNotification={onToggleNotification}
      />
    ),
    [
      notificationMessages,
      notificationVisibility,
      getMemoryPhoto,
      onNotifyPress,
      onChatPress,
      onProfilePress,
      onToggleNotification,
    ],
  );

  const renderAllContact = useCallback(
    ({ item }: { item: RegisteredContact | InvitableContact }) => {
      const isReg = 'friendId' in item;
      return (
        <AllContactCard
          contact={item}
          isRegistered={isReg}
          onInvite={onInviteContact}
          onChat={onChatFromContact}
        />
      );
    },
    [onInviteContact, onChatFromContact],
  );

  const hasFriends = friends.length > 0;
  const hasAllContacts = registeredContacts.length > 0 || invitableContacts.length > 0;

  const toggleShowAll = useCallback(() => {
    setShowAllContacts((prev) => !prev);
  }, []);

  if (!hasFriends && !hasAllContacts) {
    return (
      <View style={styles.container}>
        <Header
          userName={user.displayName}
          userPhotoUrl={user.photoUrl}
          onLogout={onLogout}
          onProfilePress={onProfilePhotoPress}
          onSyncContacts={onSyncContacts}
          isSyncing={isSyncing}
        />
        <ScanningBanner progress={faceMatchingProgress} />
        <EmptyState
          title="No friends yet"
          message="Sync your contacts to find friends who are on Yaari!"
          action={
            onSyncContacts ? (
              <Button
                title={isSyncing ? 'Syncing...' : 'Sync Contacts'}
                onPress={onSyncContacts}
                loading={isSyncing}
                size="md"
                style={styles.syncButton}
              />
            ) : undefined
          }
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        userName={user.displayName}
        userPhotoUrl={user.photoUrl}
        onLogout={onLogout}
        onProfilePress={onProfilePhotoPress}
        onSyncContacts={onSyncContacts}
        isSyncing={isSyncing}
      />

      <ScanningBanner progress={faceMatchingProgress} />

      {showAllContacts ? (
        <>
          <View style={styles.showAllBar}>
            <Button
              title="Back to recent"
              onPress={toggleShowAll}
              variant="ghost"
              size="sm"
            />
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder="Search contacts..."
            placeholderTextColor={colors.text.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
          />
          <FlatList
            data={allContactsList}
            keyExtractor={(item) => item.phoneNumber}
            renderItem={renderAllContact}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <Text style={styles.sectionTitle}>
                All Contacts
              </Text>
            }
          />
        </>
      ) : (
        <FlatList
          ListHeaderComponent={
            <>
              <TextInput
                style={[styles.searchInput, styles.searchInputInline]}
                placeholder="Search friends..."
                placeholderTextColor={colors.text.muted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {filteredFriends.length > 0 && (
                <Text style={styles.sectionTitle}>
                  Recently Contacted
                </Text>
              )}
            </>
          }
          data={filteredFriends}
          keyExtractor={(item) => item.id}
          renderItem={renderFriend}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            hasAllContacts ? (
              <View style={styles.footerSection}>
                <Button
                  title="Show all contacts"
                  onPress={toggleShowAll}
                  variant="ghost"
                  size="md"
                  style={styles.showAllBtn}
                />
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
    marginBottom: 10,
    color: colors.text.secondary,
  },
  list: { paddingHorizontal: 15, paddingBottom: 30 },
  syncButton: { marginTop: spacing.lg },
  searchInput: {
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.surface,
    color: colors.text.primary,
    fontSize: 15,
  },
  searchInputInline: {
    marginTop: spacing.sm,
  },
  showAllBar: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  showAllBtn: {
    alignSelf: 'center',
    marginTop: spacing.md,
  },
  footerSection: {
    paddingTop: spacing.xl,
    paddingBottom: 30,
    alignItems: 'center',
  },
});

import ContentCard from '@/components/cards/ContentCard';
import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { AlertModal } from '@/components/ui/AlertModal';
import Back from '@/components/ui/Back';
import { useAlert } from '@/hooks/useAlert';
import { useBookmark } from '@/providers/BookmarkProvider';
import { useTheme } from '@/providers/ThemeProvider';
import { DarkTheme } from '@/theme/theme';
import { Content } from '@/types/content.type';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const BookmarksScreen = () => {
  const { theme } = useTheme();
  const { bookmarks, clearBookmarks } = useBookmark();
  const { showAlert, alertState } = useAlert();

  const renderBookmarkItem = ({ item }: { item: Content }) => (
    <ContentCard content={item} gridType="column" size="small" />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View
        style={[
          styles.emptyIconContainer,
          { backgroundColor: theme.colors.primary + '20' },
        ]}
      >
        <Ionicons
          name="bookmark-outline"
          size={64}
          color={theme.colors.primary}
        />
      </View>

      <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
        No Bookmarks Yet
      </Text>

      <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
        Content you bookmark will appear here for quick access.
      </Text>

      <TouchableOpacity
        style={[
          styles.exploreButton,
          { backgroundColor: theme.colors.primary },
        ]}
        onPress={() => router.push('/(protected)/home')}
      >
        <Ionicons name="compass" size={18} color="#FFFFFF" />
        <Text style={[styles.exploreText, { color: '#FFFFFF' }]}>
          Explore Content
        </Text>
      </TouchableOpacity>
    </View>
  );

  const handleClearAll = async () => {
    const confirm = await showAlert({
      title: 'Clear All bookmarks?',
      message:
        'This will remove all your saved bookmarks. This action cannot be undone.',
      type: 'confirm',
      confirmText: 'Delete',
      cancelText: 'Cancel',
    });

    if (confirm) {
      clearBookmarks();
    }
  };

  return (
    <BackgroundWrapper variant="withCircles">
      <Back title="My Bookmarks" subtitle="Items saved" />

      <FlatList
        data={bookmarks}
        renderItem={renderBookmarkItem}
        keyExtractor={(item, index) => item.id || `item-${index}`}
        numColumns={2}
        columnWrapperStyle={styles.gridContainer}
        contentContainerStyle={styles.gridContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState()}
      />

      {bookmarks?.length > 0 && (
        <View style={styles.fabContainer}>
          <TouchableOpacity
            style={[styles.fabButton, { backgroundColor: theme.colors.error }]}
            onPress={handleClearAll}
          >
            <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
            <Text style={styles.fabText}>Clear All</Text>
          </TouchableOpacity>
        </View>
      )}

      <AlertModal {...alertState} />
    </BackgroundWrapper>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  headerContent: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontFamily: 'Fredoka_700Bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
  },
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  headerButtonText: {
    fontSize: 14,
    fontFamily: 'Fredoka_500Medium',
  },
  listContainer: {
    paddingHorizontal: 16,
  },
  gridContainer: {
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
    paddingHorizontal: DarkTheme.padding.appPadding,
  },
  gridContent: {
    paddingBottom: 32,
  },
  bookmarkCard: {
    flexDirection: 'row',
    padding: 16,
    marginBottom: 12,
    borderRadius: 20,
  },
  coverContainer: {
    position: 'relative',
    marginRight: 16,
  },
  coverImage: {
    borderRadius: 12,
  },
  coverPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000',
  },
  contentInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 18,
    fontFamily: 'Fredoka_600SemiBold',
    lineHeight: 24,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modeTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  modeText: {
    fontSize: 12,
    fontFamily: 'Fredoka_500Medium',
  },
  removeButton: {
    padding: 6,
  },
  editCheckbox: {
    justifyContent: 'center',
    paddingLeft: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontFamily: 'Fredoka_600SemiBold',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.8,
    marginBottom: 32,
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: DarkTheme.radius.button,
    gap: 8,
  },
  exploreText: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  confirmModal: {
    width: '100%',
    maxWidth: 400,
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
  },
  modalIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Fredoka_700Bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    opacity: 0.8,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 2,
  },
  confirmButton: {},
  cancelButtonText: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
  confirmButtonText: {
    fontSize: 16,
    fontFamily: 'Fredoka_600SemiBold',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 32,
    right: 20,
    zIndex: 100,
  },
  fabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: DarkTheme.radius.button,
    gap: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  fabText: {
    fontSize: 14,
    fontFamily: 'Fredoka_600SemiBold',
    color: '#FFFFFF',
  },
});

export default BookmarksScreen;

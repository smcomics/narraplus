import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { COMMUNITY_TERMS_SUMMARY } from '@/utils/communityModeration';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '@/providers/ThemeProvider';

type CommunityTermsGateProps = {
  loading: boolean;
  onAccept: () => Promise<void>;
};

export const CommunityTermsGate: React.FC<CommunityTermsGateProps> = ({
  loading,
  onAccept,
}) => {
  const { theme } = useTheme();
  const [submitting, setSubmitting] = React.useState(false);

  const handleAccept = async () => {
    if (submitting) return;

    setSubmitting(true);
    try {
      await onAccept();
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <BackgroundWrapper variant="withCircles">
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" />
        </View>
      </BackgroundWrapper>
    );
  }

  return (
    <BackgroundWrapper variant="withCircles">
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <GlassCard variant="elevated" style={styles.card}>
          <View style={[styles.iconWrap, { backgroundColor: theme.colors.primary }]}>
            <Ionicons name="shield-checkmark" size={30} color={theme.colors.fillText} />
          </View>
          <Text style={[styles.title, { color: theme.colors.text }]}>Community Terms</Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Before you can view or create user-generated content, please agree
            to our Community Terms.
          </Text>
          <Text style={[styles.summary, { color: theme.colors.text }]}>
            {COMMUNITY_TERMS_SUMMARY}
          </Text>
          <View style={[styles.notice, { backgroundColor: theme.colors.primary + '18' }]}>
            <Ionicons name="flag" size={18} color={theme.colors.primary} />
            <Text style={[styles.noticeText, { color: theme.colors.textSecondary }]}>
              You can flag objectionable content and block abusive users at any
              time from posts and comments.
            </Text>
          </View>
          <Button
            title="Agree & Continue"
            onPress={handleAccept}
            loading={submitting}
            disabled={submitting}
            size="small"
          />
        </GlassCard>
      </ScrollView>
    </BackgroundWrapper>
  );
};

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    padding: 20,
    gap: 14,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7E3FF2',
    alignSelf: 'center',
  },
  title: {
    fontSize: 22,
    fontFamily: 'Fredoka_600SemiBold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Fredoka_400Regular',
    textAlign: 'center',
    lineHeight: 22,
  },
  summary: {
    fontSize: 15,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 22,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
    borderRadius: 14,
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Fredoka_400Regular',
    lineHeight: 20,
  },
});

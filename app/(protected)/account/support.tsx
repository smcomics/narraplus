import { BackgroundWrapper } from '@/components/layout/BackgroundWrapper';
import Back from '@/components/ui/Back';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { useTheme } from '@/providers/ThemeProvider';
import React from 'react';
import { Linking, Text, View } from 'react-native';

const HelpAndSupport = () => {
  const { theme } = useTheme();
  const handleHelp = () => {
    const subject = subjectInput;
    const message = messageInput;

    const mailtoURL = `mailto:smcomicsnaija@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(message)}`;

    Linking.openURL(mailtoURL);
  };

  const [subjectInput, setSubjectInput] = React.useState('');
  const [messageInput, setMessageInput] = React.useState('');

  return (
    <BackgroundWrapper>
      <Back title="Support" />
      <GlassCard style={{ padding: theme.padding.appPadding }}>
        <View style={{ paddingBottom: 16 }}>
          <Text
            style={{
              marginTop: 10,
              color: 'white',
              marginBottom: 10,
            }}
          >
            Subject:
          </Text>
          <Input
            value={subjectInput}
            onChangeText={(text) => setSubjectInput(text)}
            placeholder="Subject"
          />

          <Text style={{ marginTop: 10, color: 'white', marginBottom: 10 }}>
            Message:
          </Text>
          <Input
            multiline
            value={messageInput}
            onChangeText={(text) => setMessageInput(text)}
            textAlignVertical="top"
            placeholder="Type your message"
          />
          <Button
            title={'Submit Request'}
            onPress={handleHelp}
            disabled={!subjectInput || !messageInput}
            size="small"
          />
        </View>
      </GlassCard>
    </BackgroundWrapper>
  );
};

export default HelpAndSupport;

import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DetailHeader } from '@/components/detail-header';
import { FormError } from '@/components/form-error';
import { Button, Input, LoadError, OfflineBanner, PressableScale, Skeleton, Text } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { useTheme } from '@/hooks/use-theme';
import { errorMessage } from '@/services/errors';
import { useMessages } from '@/services/queries';
import { support } from '@/services/support';
import { type ChatMessage } from '@/services/types';
import { hitTarget, radius, spacing } from '@/theme';
import { timeLabel } from '@/utils/date';

const QUICK = ['My transfer did not arrive', 'I lost my card', 'Talk to a person'];

function Words({ item }: { item: ChatMessage }) {
  const { colors } = useTheme();
  const mine = item.from === 'you';
  return (
    <View
      accessible
      accessibilityLabel={`${mine ? 'You' : 'Peak Remit'}: ${item.text}, ${timeLabel(item.at)}`}
      style={[styles.message, mine && styles.mine]}>
      <View
        style={[
          styles.words,
          mine
            ? [styles.mineWords, { backgroundColor: colors.brand }]
            : [styles.ourWords, { backgroundColor: colors.brandTint }],
        ]}>
        <Text color={mine ? 'onBrand' : 'textPrimary'}>{item.text}</Text>
      </View>
      <Text variant="caption" color="textSecondary">
        {timeLabel(item.at)}
      </Text>
    </View>
  );
}

export default function ChatScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const online = useOnline();
  const queryClient = useQueryClient();
  const { data, isError, refetch } = useMessages();
  const list = useRef<FlatList<ChatMessage>>(null);
  const [text, setText] = useState('');
  const [stage, setStage] = useState<'idle' | 'sending' | 'typing'>('idle');
  const [problem, setProblem] = useState<string | null>(null);

  const send = async (words: string) => {
    const message = words.trim();
    if (!message || stage !== 'idle') return;
    if (!online) return setProblem('No internet. Connect and send it again.');
    setProblem(null);
    setStage('sending');
    const refresh = () => queryClient.invalidateQueries({ queryKey: ['messages'] });
    try {
      await support.send(message);
      setText('');
      await refresh();
      setStage('typing');
      await support.answer(message);
      await refresh();
    } catch (error) {
      setProblem(errorMessage(error));
    }
    setStage('idle');
  };

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[
        styles.screen,
        { backgroundColor: colors.background, paddingTop: insets.top + spacing.md },
      ]}>
      <View style={styles.frame}>
        <DetailHeader title="Chat" />
        {online ? null : <OfflineBanner />}
        {isError ? (
          <View style={styles.list}>
            <LoadError what="your messages" onRetry={refetch} />
          </View>
        ) : !data ? (
          <View style={[styles.list, styles.content]}>
            <Skeleton width="70%" height={64} round={radius.panel} />
          </View>
        ) : (
          <FlatList
            ref={list}
            data={data}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <Words item={item} />}
            style={styles.list}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => list.current?.scrollToEnd()}
            ListFooterComponent={
              stage === 'typing' ? (
                <Text variant="caption" color="textSecondary" accessibilityLiveRegion="polite">
                  Peak Remit is typing...
                </Text>
              ) : data.length === 1 ? (
                <View style={styles.quick}>
                  {QUICK.map((question) => (
                    <PressableScale
                      key={question}
                      accessibilityLabel={question}
                      onPress={() => send(question)}
                      style={[styles.question, { borderColor: colors.brandInk }]}>
                      <Text variant="label" color="brandInk">
                        {question}
                      </Text>
                    </PressableScale>
                  ))}
                </View>
              ) : undefined
            }
          />
        )}
        <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
          <FormError message={problem} />
          <Input
            label="Your message"
            placeholder="Type here"
            value={text}
            onChangeText={(next) => {
              setText(next);
              setProblem(null);
            }}
            maxLength={300}
            returnKeyType="send"
            onSubmitEditing={() => send(text)}
            hint="Never type your PIN, BVN or card number. Answers are automatic in this demo."
          />
          <Button
            icon="send-outline"
            label="Send"
            loading={stage !== 'idle'}
            disabled={!text.trim() && stage === 'idle'}
            onPress={() => send(text)}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: spacing.screen,
  },
  list: { flex: 1 },
  content: { gap: spacing.md, paddingVertical: spacing.lg },
  message: { alignItems: 'flex-start', gap: spacing.xs },
  mine: { alignItems: 'flex-end' },
  words: { maxWidth: '84%', padding: spacing.lg, borderRadius: radius.panel },
  mineWords: { borderBottomRightRadius: spacing.xs },
  ourWords: { borderBottomLeftRadius: spacing.xs },
  quick: { alignItems: 'flex-start', gap: spacing.sm },
  question: {
    minHeight: hitTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  footer: { gap: spacing.md, paddingTop: spacing.sm },
});

import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { assets, AudioAssetKey } from '../../constants/assets';
import { colors, radius, spacing } from '../../constants/theme';
import { loadSettings } from '../../services/settingsService';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';

interface AudioPlayerControlProps {
  audioKey?: AudioAssetKey;
  label?: string;
}

export function AudioPlayerControl({
  audioKey,
  label = 'Play Audio',
}: AudioPlayerControlProps) {
  const source = audioKey ? assets.audio[audioKey] : null;
  const player = useAudioPlayer(source);
  const status = useAudioPlayerStatus(player);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadSettings()
        .then((settings) => {
          if (active) {
            setSoundEnabled(settings.soundEffectsEnabled);
          }
        })
        .catch(() => {
          if (active) {
            setSoundEnabled(true);
          }
        });

      return () => {
        active = false;
      };
    }, [])
  );

  if (!source) {
    return (
      <View style={styles.unavailableBox}>
        <AppText variant="caption" color="textSecondary">
          Audio not available for this item yet.
        </AppText>
      </View>
    );
  }

  if (!soundEnabled) {
    return (
      <View style={styles.unavailableBox}>
        <AppText variant="caption" color="textSecondary">
          Sound is muted in Settings.
        </AppText>
      </View>
    );
  }

  const handlePlay = () => {
    if (status.playing) {
      return;
    }
    player.seekTo(0);
    player.play();
  };

  const handleReplay = () => {
    player.pause();
    player.seekTo(0);
    player.play();
  };

  return (
    <View style={styles.row}>
      <Button
        label={status.playing ? 'Playing...' : label}
        variant="primary"
        onPress={handlePlay}
        disabled={status.playing}
        style={styles.button}
      />
      <Button
        label="Replay"
        variant="secondary"
        onPress={handleReplay}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.componentSpacing,
  },
  button: {
    flex: 1,
  },
  unavailableBox: {
    backgroundColor: colors.warmBackground,
    borderRadius: radius.button,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

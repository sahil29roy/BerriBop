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
  const [playbackError, setPlaybackError] = useState<string | null>(null);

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

  const handlePlay = async () => {
    if (!status.isLoaded || status.playing) {
      return;
    }

    setPlaybackError(null);
    try {
      if (status.currentTime > 0 || status.didJustFinish) {
        await player.seekTo(0);
      }
      player.play();
    } catch (err: unknown) {
      console.error('Failed to play audio:', err);
      setPlaybackError('Could not play audio. Please try again.');
    }
  };

  const handleReplay = async () => {
    if (!status.isLoaded) {
      return;
    }

    setPlaybackError(null);
    try {
      player.pause();
      await player.seekTo(0);
      player.play();
    } catch (err: unknown) {
      console.error('Failed to replay audio:', err);
      setPlaybackError('Could not replay audio. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Button
          label={status.playing ? 'Playing...' : label}
          variant="primary"
          onPress={handlePlay}
          disabled={!status.isLoaded || status.playing}
          style={styles.playButton}
        />
        <Button
          label="Replay"
          variant="secondary"
          onPress={handleReplay}
          disabled={!status.isLoaded}
          style={styles.replayButton}
        />
      </View>
      {playbackError ? (
        <AppText variant="caption" color="darkBrown">
          {playbackError}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.componentSpacing,
  },
  playButton: {
    flex: 1.7,
    paddingHorizontal: spacing.md,
  },
  replayButton: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  unavailableBox: {
    backgroundColor: colors.warmBackground,
    borderRadius: radius.button,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

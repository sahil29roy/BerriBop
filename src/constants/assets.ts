import { ImageSourcePropType } from 'react-native';

export const assets = {
  mascots: {
    bear: require('../../assets/mascots/bear/bear.png') as ImageSourcePropType,
    parrot: require('../../assets/mascots/parrot/parrot.png') as ImageSourcePropType,
  },
  appIcons: {
    icon: require('../../assets/icon.png') as ImageSourcePropType,
    splashIcon: require('../../assets/splash-icon.png') as ImageSourcePropType,
  },
  audio: {
    wordApple: require('../../assets/sounds/audio/word-apple.wav') as number,
    wordBear: require('../../assets/sounds/audio/word-bear.wav') as number,
    sentenceGreeting:
      require('../../assets/sounds/audio/sentence-greeting.wav') as number,
    listeningStory:
      require('../../assets/sounds/audio/listening-story.wav') as number,
  },
} as const;

export type AudioAssetKey = keyof typeof assets.audio;

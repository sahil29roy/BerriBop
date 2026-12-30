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
} as const;

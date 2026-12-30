import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

export default function WorldScreen() {
  const { worldId } = useLocalSearchParams<{ worldId: string }>();

  return (
    <View>
      <Text>{worldId}</Text>
    </View>
  );
}

import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

export default function LessonScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();

  return (
    <View>
      <Text>{lessonId}</Text>
    </View>
  );
}

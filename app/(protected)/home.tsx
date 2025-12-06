import Main from '@/components/Main';
import { useContent } from '@/providers/ContentProvider';

export default function HomeScreen() {
  const {
    latestReadingContents,
    topReadingContents,
    collectionsReading,
    featuredReading,
    progressReading,
    loading,
  } = useContent();
  return (
    <Main
      latestContents={latestReadingContents}
      topContents={topReadingContents}
      collections={collectionsReading}
      featuredContent={featuredReading}
      inProgress={progressReading}
      loading={loading}
      type="reading"
    />
  );
}

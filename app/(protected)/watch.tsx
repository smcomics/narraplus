import Main from '@/components/Main';
import { useContent } from '@/providers/ContentProvider';
import React from 'react';

const Watch = () => {
  const {
    latestWatchingContents,
    topWatchingContents,
    collectionsWatching,
    featuredWatching,
    progressWatching,
    loading,
  } = useContent();
  return (
    <Main
      latestContents={latestWatchingContents}
      topContents={topWatchingContents}
      collections={collectionsWatching}
      featuredContent={featuredWatching}
      inProgress={progressWatching}
      loading={loading}
      type="watching"
    />
  );
};

export default Watch;

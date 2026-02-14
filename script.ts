import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { firestore } from './firebase';
import { Content } from './types/content.type';

const recreateLatestWebnovels = async () => {
  try {
    console.log('🚀 Fetching last ...');

    const comicsRef = collection(firestore, 'comics');
    const comicsQuery = query(comicsRef, where('key', '==', 'tud1'));

    const snapshot = await getDocs(comicsQuery);

    if (snapshot.empty) {
      console.error('❌ No comics found');
      return;
    }

    console.log(`✅ Found ${snapshot.size} comics`);

    for (const comicDoc of snapshot.docs) {
      const comicData = comicDoc.data();

      const contentId = `comic-${comicDoc.id}`;

      const webnovelContent: Content = {
        id: contentId,
        title: comicData.title || 'Untitled Comic',
        collectionId: comicData.collectionId || 'default-collection',
        collection: comicData.collection || 'Webnovels',
        collectionNum: comicData.collectionNum || 1,
        author: comicData.author || 'Unknown Author',
        genre: comicData.genre || ['drama'],
        tagLine: comicData.tag || 'Slice of Life',
        length: comicData.pages || 0,
        key: comicData.key || contentId,
        num: comicData.num || 0,
        synopsis:
          comicData.preview ||
          'A powerful webnovel migrated from the comics collection.',
        thumbnail: comicData.img || '',
        rating: comicData.rating || 0,
        reviews: comicData.reviews || 0,
        totalRatings: comicData.reviews || 0,
        totalViews: comicData.totalViews || comicData.view || 0,
        totalCompletions: comicData.totalCompletions || 0,
        status: 'published',
        package: 'free',
        categoryId: 'comic',
        categoryName: 'Comic',
        contentUrl: comicData.pdf || '',
        mode: 'reading',
        uploadedAt: comicData.uploaded || Timestamp.now(),
        updatedAt: Timestamp.now(),
        publishedAt: comicData.uploaded || Timestamp.now(),
        viewerIds: comicData.viewIds || [],
      };

      const contentRef = doc(firestore, 'contents', contentId);
      await setDoc(contentRef, webnovelContent);

      console.log(`📘 Migrated: ${webnovelContent.title}`);
    }

    console.log(`🎉 Successfully migrated last ${snapshot.size} comics!`);
  } catch (error) {
    console.error('❌ Error migrating comics:', error);
    throw error;
  }
};

// Run script
export const runWebnovelRecreation = async () => {
  try {
    await recreateLatestWebnovels();
  } catch (error) {
    console.error('Failed to recreate webnovels:', error);
  }
};

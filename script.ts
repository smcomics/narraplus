import { doc, getDoc, setDoc, Timestamp } from 'firebase/firestore';
import { firestore } from './firebase';
import { Content } from './types/content.type';

const recreateWebnovel = async () => {
  try {
    console.log('🚀 Fetching webnovel from comics table...');

    // Fetch the original data from comics table
    const comicDocRef = doc(firestore, 'comics', 'vSmFb0ZGq9DkL1LlOmaB');
    const comicSnapshot = await getDoc(comicDocRef);

    if (!comicSnapshot.exists()) {
      console.error('❌ Webnovel not found in comics table');
      return;
    }

    const comicData = comicSnapshot.data();
    console.log('✅ Found webnovel:', comicData.title);

    // Map to new Content structure
    const webnovelContent: Content = {
      id: 'webnovel-vSmFb0ZGq9DkL1LlOmaB',
      title: comicData.title || 'The Vast Mind Of A Broken Mind',
      description:
        comicData.preview ||
        'A collection of poems that tell the stories of the untouched side of the human mind',
      collectionId: comicData.collectionId || 'zILNTNEv2h5Fho4pXrLr',
      collection: comicData.collection || 'The Vast Mind Of A Broken Mind',
      collectionNum: comicData.collectionNum || 2,
      author: comicData.author || 'John Uche, Richard Kennery',
      genre: comicData.genre || ['drama', 'mystery'],
      tagLine: comicData.tag || 'Slice Of Life',
      length: comicData.pages || 25, // Using pages as length
      key: comicData.key || 'TheVastMindOfABrokenMind1',
      num: comicData.num || 23,
      synopsis:
        comicData.preview ||
        'The vast mind of a broken being is a collection of poems that tell the stories of the untouched side of the human mind, most especially the unbelievable ones. Each poems carry a raw authenticity, untold view and directly burning stories.',
      thumbnail:
        comicData.img ||
        'https://firebasestorage.googleapis.com/v0/b/sm-comics.appspot.com/o/comic-images%2FThe_Vast_Mind_Of_A_Broken_Mind1?alt=media&token=af5e5c62-2537-42a9-a179-af5055ad802f',
      rating: comicData.rating || 4,
      reviews: comicData.reviews || 1,
      totalRatings: comicData.reviews || 1, // Using reviews as totalRatings
      totalViews: comicData.totalViews || comicData.view || 11,
      totalCompletions: comicData.totalCompletions || 3,
      status: comicData.status === 'published' ? 'published' : 'published',
      package: comicData.package === 'free' ? 'free' : 'free',
      categoryId: 'webnovel',
      categoryName: 'Webnovel',
      contentUrl:
        comicData.pdf ||
        'https://firebasestorage.googleapis.com/v0/b/sm-comics.appspot.com/o/comics-pdf%2FThe_Vast_Mind_Of_A_Broken_Mind1?alt=media&token=fa07f0c3-b795-4f3a-bbeb-343588600f34',
      uploadedAt: comicData.uploaded || Timestamp.now(),
      updatedAt: Timestamp.now(),
      publishedAt: comicData.uploaded || Timestamp.now(),
      metadata: {
        originalType: comicData.type || 'comic',
        duration: comicData.duration || 0,
        schedule: comicData.schedule || null,
        scheduleDate: comicData.scheduleDate || null,
        originalViewCount: comicData.view || 9,
        migrationDate: new Date().toISOString(),
      },
      viewerIds: comicData.viewIds || [
        'm9qVpNeJHZODvB3GWhylHJV4nf43',
        'VxIftF9dHgcC6oeAEkpC9gUXoyn2',
        'cl0yNKT1maPZ0h0y9c4TqcRkFco2',
        'wlycO0szRdWD3ob2ZUEWDWRBcRD2',
        'wTQH4uuDLmZ1cfCRtt0Lywzajvk1',
        'xjliXSyCoWe72d3THXlzFDAG7EL2',
        '6ciWKUVEuKaBiV87vh96R45vp702',
        'eLmQlSsgtBOxA05VmddV375fzYk1',
        'DWjLqlGGMDg3q4rEU98hlSaIAVH2',
      ],
    };

    // Create in contents table
    const contentDocRef = doc(firestore, 'contents', webnovelContent.id!);
    await setDoc(contentDocRef, webnovelContent);

    console.log('🎉 Webnovel successfully recreated in contents table!');
    console.log('📖 Title:', webnovelContent.title);
    console.log('👤 Author:', webnovelContent.author);
    console.log('📚 Category:', webnovelContent.categoryName);
    console.log('📊 Pages:', webnovelContent.length);
    console.log('⭐ Rating:', webnovelContent.rating);
    console.log('👥 Viewers:', webnovelContent.viewerIds.length);
  } catch (error) {
    console.error('❌ Error recreating webnovel:', error);
    throw error;
  }
};

// Run the script
export const runWebnovelRecreation = async () => {
  try {
    await recreateWebnovel();
  } catch (error) {
    console.error('Failed to recreate webnovel:', error);
  }
};

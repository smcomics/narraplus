// import { useTheme } from '@/providers/ThemeProvider';
// import { Ionicons } from '@expo/vector-icons';
// import { BlurView } from 'expo-blur';
// import { Tabs } from 'expo-router';
// import { StyleSheet, View } from 'react-native';

// export default function TabsLayout() {
//   const { theme } = useTheme();

//   return (
//     <Tabs
//       screenOptions={{
//         headerShown: false,
//         tabBarActiveTintColor: theme.colors.primary,
//         tabBarInactiveTintColor: theme.colors.textSecondary,
//         tabBarStyle: {
//           position: 'absolute',
//           bottom: 0,
//           left: 20,
//           right: 20,
//           height: 70,
//           borderRadius: 20,
//           borderTopWidth: 0,
//           backgroundColor: 'transparent',
//           elevation: 0,
//           shadowColor: 'transparent',
//         },
//         tabBarBackground: () => (
//           <BlurView
//             intensity={30}
//             tint="dark"
//             style={StyleSheet.absoluteFill}
//           />
//         ),
//         tabBarItemStyle: {
//           borderRadius: 16,
//           marginHorizontal: 4,
//           marginVertical: 6,
//         },
//       }}
//     >
//       <Tabs.Screen
//         name="home"
//         options={{
//           title: 'Home',
//           tabBarIcon: ({ color, size, focused }) => (
//             <View style={[focused && styles.activeIconContainer]}>
//               <Ionicons
//                 name={focused ? 'home' : 'home-outline'}
//                 size={focused ? 14 : size}
//                 color={color}
//               />
//             </View>
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="community"
//         options={{
//           title: 'Community',
//           tabBarIcon: ({ color, size, focused }) => (
//             <View style={[focused && styles.activeIconContainer]}>
//               <Ionicons
//                 name={focused ? 'people' : 'people-outline'}
//                 size={focused ? 26 : size}
//                 color={color}
//               />
//             </View>
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="library"
//         options={{
//           title: 'Library',
//           tabBarIcon: ({ color, size, focused }) => (
//             <View style={[focused && styles.activeIconContainer]}>
//               <Ionicons
//                 name={focused ? 'library' : 'library-outline'}
//                 size={focused ? 26 : size}
//                 color={color}
//               />
//             </View>
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="notifications"
//         options={{
//           title: 'Notifications',
//           tabBarIcon: ({ color, size, focused }) => (
//             <View style={[focused && styles.activeIconContainer]}>
//               <Ionicons
//                 name={focused ? 'notifications' : 'notifications-outline'}
//                 size={focused ? 26 : size}
//                 color={color}
//               />
//               {/* Notification badge */}
//               <View style={styles.badge}>
//                 <View
//                   style={[
//                     styles.badgeDot,
//                     { backgroundColor: theme.colors.primary },
//                   ]}
//                 />
//               </View>
//             </View>
//           ),
//         }}
//       />
//       <Tabs.Screen
//         name="profile"
//         options={{
//           title: 'Profile',
//           tabBarIcon: ({ color, size, focused }) => (
//             <View style={[focused && styles.activeIconContainer]}>
//               <Ionicons
//                 name={focused ? 'person' : 'person-outline'}
//                 size={focused ? 26 : size}
//                 color={color}
//               />
//             </View>
//           ),
//         }}
//       />
//     </Tabs>
//   );
// }

// const styles = StyleSheet.create({
//   activeIconContainer: {
//     backgroundColor: 'rgba(200, 43, 190, 0.2)',
//     padding: 8,
//     borderRadius: 12,
//     transform: [{ translateY: -5 }],
//   },
//   badge: {
//     position: 'absolute',
//     top: -5,
//     right: -5,
//   },
//   badgeDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//   },
// });

//   const handleSaveProgress = async () => {
//     if (!user?.uid || !comic) return;
//     setIsSaving(true);
//     try {
//       const userDocRef = doc(firestore, 'users', user.uid);
//       const comicRef = doc(firestore, 'comics', comicId);
//       const analyticsRef = doc(firestore, 'analytics', 'analytics');
//       await updateDoc(comicRef, {
//         totalReads: increment(1),
//       });
//       await updateDoc(analyticsRef, {
//         reads: increment(1),
//       });
//       const finishedBook = currentPage === comic.pages;
//       if (finishedBook) {
//         await updateDoc(comicRef, {
//           totalCompletions: increment(1),
//         });
//         await updateDoc(analyticsRef, {
//           completion: increment(1),
//         });
//       }

//       if (currentPage > 0 && comic.pages > 0) {
//         const bookDataToSave = {
//           ...comic,
//           id: comicId,
//           numberOfPages: comic.pages,
//           page: currentPage,
//           lastReadTimestamp: new Date(),
//         };
//         const booksCollectionRef = collection(userDocRef, 'books');
//         const userBooksSnapshot = await getDocs(booksCollectionRef);
//         const existingBook = userBooksSnapshot.docs.find(
//           (doc) => doc.data().id === comicId
//         );
//         if (existingBook) {
//           await updateDoc(existingBook.ref, {
//             page: currentPage,
//             lastReadTimestamp: new Date(),
//             numberOfPages: comic.pages,
//           });
//         } else {
//           await addDoc(booksCollectionRef, bookDataToSave);
//         }
//         if (finishedBook && comic.package) {
//           const coinIncrementValue =
//             comic.package === 'premium' ? 10 : comic.package === 'free' ? 1 : 5;
//           await updateDoc(userDocRef, {
//             coins: increment(coinIncrementValue),
//           });
//           showToast(`+${coinIncrementValue} coins earned!`, 'success');
//         }
//       }
//       showToast('Progress saved', 'success');
//     } catch (error) {
//       console.error('Error saving progress:', error);
//       showToast('Failed to save progress', 'error');
//     } finally {
//       setTimeout(() => {
//         setIsSaving(false);
//         router.back();
//       }, 500);
//     }
//   };

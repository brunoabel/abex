import { collection, getDocs, writeBatch, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { games } from '../data/games';
import { handleFirestoreError, OperationType } from '../utils/errorHandlers';

const ADMIN_EMAIL = "brunoaaraujo2005@gmail.com";

export async function seedGames() {
  const path = 'games';
  try {
    // Only attempt to seed if the user is the admin and logged in
    const user = auth.currentUser;
    if (!user || user.email !== ADMIN_EMAIL) {
      return;
    }

    const gamesRef = collection(db, path);
    const snapshot = await getDocs(gamesRef);

    if (snapshot.empty) {
      console.log('Seeding games to Firestore...');
      const batch = writeBatch(db);
      
      games.forEach((game) => {
        const gameDoc = doc(gamesRef, game.id);
        batch.set(gameDoc, game);
      });

      await batch.commit();
      console.log('Games seeded successfully!');
    }
  } catch (error) {
    // Check if it's a permission error and handle it
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } else {
      console.error('Error seeding games:', error);
    }
  }
}

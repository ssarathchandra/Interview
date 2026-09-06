import { Request, Response } from 'express';
import { db } from '../../config/database';
import { usersTable } from '../../db/schema/users.schema';
import { eq } from 'drizzle-orm';

export const syncUser = async (req: Request, res: Response): Promise<void> => {
    // Extract data passed down from the auth.middleware
    const { uid, email } = res.locals.user;

    try {
        // Check if user already exists in MySQL
        const existingUser = await db.select().from(usersTable).where(eq(usersTable.firebaseUid, uid));

        if (existingUser.length === 0) {
            // Create new user
            await db.insert(usersTable).values({
                firebaseUid: uid,
                email: email || '',
            });
            res.status(201).json({ message: 'User created in MySQL', uid });
            return;
        }

        res.status(200).json({ message: 'User already synced', user: existingUser[0] });
    } catch (error) {
        console.error("Database error:", error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
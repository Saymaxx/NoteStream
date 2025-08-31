import {
  users,
  notes,
  otpVerifications,
  type User,
  type UpsertUser,
  type InsertNote,
  type Note,
  type InsertOtpVerification,
  type OtpVerification,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: Omit<UpsertUser, 'id'>): Promise<User>;
  updateUserEmailVerified(email: string): Promise<void>;
  
  // Note operations
  createNote(note: InsertNote): Promise<Note>;
  getUserNotes(userId: string): Promise<Note[]>;
  deleteNote(id: string, userId: string): Promise<void>;
  toggleNoteFavorite(id: string, userId: string): Promise<Note>;
  
  // OTP operations
  createOtpVerification(otp: InsertOtpVerification): Promise<OtpVerification>;
  getOtpVerification(email: string, otp: string): Promise<OtpVerification | undefined>;
  markOtpAsVerified(email: string, otp: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // First, try to find existing user by email or id
    let existingUser: User | undefined;
    
    if (userData.email) {
      existingUser = await this.getUserByEmail(userData.email);
    }
    
    if (!existingUser && userData.id) {
      existingUser = await this.getUser(userData.id);
    }
    
    if (existingUser) {
      // Update existing user
      const [user] = await db
        .update(users)
        .set({
          ...userData,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingUser.id))
        .returning();
      return user;
    } else {
      // Insert new user
      const [user] = await db
        .insert(users)
        .values(userData)
        .returning();
      return user;
    }
  }

  async createUser(userData: Omit<UpsertUser, 'id'>): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async updateUserEmailVerified(email: string): Promise<void> {
    await db
      .update(users)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(eq(users.email, email));
  }

  // Note operations
  async createNote(noteData: InsertNote): Promise<Note> {
    const [note] = await db
      .insert(notes)
      .values(noteData)
      .returning();
    return note;
  }

  async getUserNotes(userId: string): Promise<Note[]> {
    return await db
      .select()
      .from(notes)
      .where(and(eq(notes.userId, userId), eq(notes.isDeleted, false)))
      .orderBy(desc(notes.updatedAt));
  }

  async deleteNote(id: string, userId: string): Promise<void> {
    await db
      .update(notes)
      .set({ isDeleted: true, updatedAt: new Date() })
      .where(and(eq(notes.id, id), eq(notes.userId, userId)));
  }

  async toggleNoteFavorite(id: string, userId: string): Promise<Note> {
    const [note] = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, id), eq(notes.userId, userId)));
    
    if (!note) {
      throw new Error("Note not found");
    }

    const [updatedNote] = await db
      .update(notes)
      .set({ isFavorite: !note.isFavorite, updatedAt: new Date() })
      .where(and(eq(notes.id, id), eq(notes.userId, userId)))
      .returning();
    
    return updatedNote;
  }

  // OTP operations
  async createOtpVerification(otpData: InsertOtpVerification): Promise<OtpVerification> {
    const [otp] = await db
      .insert(otpVerifications)
      .values(otpData)
      .returning();
    return otp;
  }

  async getOtpVerification(email: string, otp: string): Promise<OtpVerification | undefined> {
    const [verification] = await db
      .select()
      .from(otpVerifications)
      .where(and(
        eq(otpVerifications.email, email),
        eq(otpVerifications.otp, otp),
        eq(otpVerifications.verified, false)
      ));
    return verification;
  }

  async markOtpAsVerified(email: string, otp: string): Promise<void> {
    await db
      .update(otpVerifications)
      .set({ verified: true })
      .where(and(
        eq(otpVerifications.email, email),
        eq(otpVerifications.otp, otp)
      ));
  }
}

export const storage = new DatabaseStorage();

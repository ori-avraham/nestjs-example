import {
  AccountsTable,
  SessionsTable,
  UsersTable,
} from '@/database/database.schema';
import { DatabaseService } from '@/database/database.service';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SignUpDto } from './dto/sign-up.dto';
import { SignInDto } from './dto/sign-in.dto';
import * as argon2 from 'argon2';
import { eq, and } from 'drizzle-orm';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService) {}

  async signUp(signUpDto: SignUpDto) {
    const { email, name, password } = signUpDto;

    // Check if user already exists
    const existingUser = await this.db.client
      .select()
      .from(UsersTable)
      .where(eq(UsersTable.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      throw new ConflictException('User already exists');
    }

    // Hash password
    const hashedPassword = await argon2.hash(password);

    // Create user
    const [createdUser] = await this.db.client
      .insert(UsersTable)
      .values({ email, name })
      .returning();

    const userId = createdUser.id;

    // Create account record
    await this.db.client.insert(AccountsTable).values({
      userId,
      accountId: crypto.randomUUID(),
      providerId: 'credentials',
      password: hashedPassword,
    });

    // Create session
    const session = await this.createSession(userId);

    return {
      userId,
      email,
      sessionToken: session.token,
      expiresAt: session.expiresAt,
    };
  }

  async signIn(signInDto: SignInDto) {
    const { email, password } = signInDto;

    // Always perform the database query regardless of email validity
    const userWithAccount = await this.db.client
      .select({
        userId: UsersTable.id,
        email: UsersTable.email,
        hashedPassword: AccountsTable.password,
      })
      .from(UsersTable)
      .innerJoin(AccountsTable, eq(UsersTable.id, AccountsTable.userId))
      .where(
        and(
          eq(UsersTable.email, email),
          eq(AccountsTable.providerId, 'credentials'),
        ),
      )
      .limit(1);

    // Always perform password verification, even if user doesn't exist
    // This ensures consistent timing regardless of whether the user exists
    const user = userWithAccount.length > 0 ? userWithAccount[0] : null;
    const hashedPassword =
      user?.hashedPassword ||
      '$argon2id$v=19$m=16,t=2,p=1$TTdOUThpQmQ4NzJ0dW1mWA$4Gr7aHV3yWyzSaU3yBlQNw'; // Dummy hash for timing consistency

    // Always verify password (even dummy hash) to maintain consistent timing
    const isPasswordValid = await argon2.verify(hashedPassword, password);

    // Only after both operations are complete, check if authentication succeeded
    if (!user || !user.hashedPassword || !isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Create new session
    const session = await this.createSession(user.userId);

    return {
      userId: user.userId,
      email: user.email,
      sessionToken: session.token,
      expiresAt: session.expiresAt,
    };
  }

  async signOut(sessionToken: string): Promise<void> {
    await this.db.client
      .delete(SessionsTable)
      .where(eq(SessionsTable.token, sessionToken));
  }

  private async createSession(
    userId: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    // Generate cryptographically secure session token
    const sessionToken = this.generateSessionToken();
    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const [session] = await this.db.client
      .insert(SessionsTable)
      .values({
        id: sessionId,
        userId,
        token: sessionToken,
        expiresAt,
        ipAddress,
        userAgent,
      })
      .returning();

    return session;
  }

  private generateSessionToken(): string {
    // Generate a cryptographically secure 32-byte token and encode as base64url
    const bytes = randomBytes(32);
    return bytes.toString('base64url');
  }

  // Utility method to clean up expired sessions
  async cleanupExpiredSessions(): Promise<void> {
    await this.db.client
      .delete(SessionsTable)
      .where(eq(SessionsTable.expiresAt, new Date()));
  }
}

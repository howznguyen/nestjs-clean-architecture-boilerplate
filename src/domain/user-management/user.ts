import { Entity, UniqueEntityID } from '@/core/entities';
import { UserProfile } from './user-profile';

export type UserRole = 'ADMIN' | 'USER';

export interface UserProps {
    email: string;
    username: string;
    password: string; // Hashed password
    firstName: string;
    lastName: string;
    role: UserRole;
    inviteCodeId?: string | null;
    lastLoginAt?: Date | null;
    profile?: UserProfile | null;
    businessInterestIds?: string[];
    createdAt?: Date;
    updatedAt?: Date;
}

export class User extends Entity<UserProps> {
    constructor(props: UserProps, id?: UniqueEntityID) {
        super(id);
        this._props = {
            ...props,
            businessInterestIds: props.businessInterestIds ?? [],
            createdAt: props.createdAt ?? new Date(),
            updatedAt: props.updatedAt ?? new Date(),
        };
    }

    private _props: UserProps;

    get email(): string {
        return this._props.email;
    }

    get username(): string {
        return this._props.username;
    }

    get password(): string {
        return this._props.password;
    }

    get firstName(): string {
        return this._props.firstName;
    }

    get lastName(): string {
        return this._props.lastName;
    }

    get fullName(): string {
        return `${this._props.firstName} ${this._props.lastName}`;
    }

    get role(): UserRole {
        return this._props.role;
    }

    get inviteCodeId(): string | null | undefined {
        return this._props.inviteCodeId;
    }

    get lastLoginAt(): Date | null | undefined {
        return this._props.lastLoginAt;
    }

    get profile(): UserProfile | null | undefined {
        return this._props.profile;
    }

    get businessInterestIds(): string[] {
        return this._props.businessInterestIds ?? [];
    }

    get createdAt(): Date {
        return this._props.createdAt!;
    }

    get updatedAt(): Date {
        return this._props.updatedAt!;
    }

    // Business logic methods

    public isAdmin(): boolean {
        return this._props.role === 'ADMIN';
    }

    public canCreateInvites(): boolean {
        // Phase 1: Only admins can create invites
        return this.isAdmin();
    }

    public updateProfile(profile: UserProfile): void {
        this._props.profile = profile;
        this._props.updatedAt = new Date();
    }

    public updateLastLogin(): void {
        this._props.lastLoginAt = new Date();
    }

    public updatePassword(hashedPassword: string): void {
        this._props.password = hashedPassword;
        this._props.updatedAt = new Date();
    }

    public addBusinessInterest(interestId: string): void {
        if (!this._props.businessInterestIds) {
            this._props.businessInterestIds = [];
        }

        if (!this._props.businessInterestIds.includes(interestId)) {
            this._props.businessInterestIds.push(interestId);
            this._props.updatedAt = new Date();
        }
    }

    public removeBusinessInterest(interestId: string): void {
        if (this._props.businessInterestIds) {
            this._props.businessInterestIds = this._props.businessInterestIds.filter(
                (id) => id !== interestId,
            );
            this._props.updatedAt = new Date();
        }
    }

    public static create(props: UserProps, id?: UniqueEntityID): User {
        // Validate props
        if (!props.email || props.email.trim().length === 0) {
            throw new Error('Email cannot be empty');
        }

        if (!props.username || props.username.trim().length === 0) {
            throw new Error('Username cannot be empty');
        }

        if (!props.password || props.password.trim().length === 0) {
            throw new Error('Password cannot be empty');
        }

        if (!props.firstName || props.firstName.trim().length === 0) {
            throw new Error('First name cannot be empty');
        }

        if (!props.lastName || props.lastName.trim().length === 0) {
            throw new Error('Last name cannot be empty');
        }

        // Set default role if not provided
        if (!props.role) {
            props.role = 'USER';
        }

        return new User(props, id);
    }
}
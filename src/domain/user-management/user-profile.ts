import { Entity, UniqueEntityID } from '@/core/entities';

export interface UserProfileProps {
    bio?: string | null;
    avatar?: string | null;
    address?: string | null;
    userId: string;
}

export class UserProfile extends Entity<UserProfileProps> {
    constructor(props: UserProfileProps, id?: UniqueEntityID) {
        super(id);
        this._props = props;
    }

    private _props: UserProfileProps;

    get bio(): string | null | undefined {
        return this._props.bio;
    }

    get avatar(): string | null | undefined {
        return this._props.avatar;
    }

    get address(): string | null | undefined {
        return this._props.address;
    }

    get userId(): string {
        return this._props.userId;
    }

    // Business logic methods

    public updateBio(bio: string): void {
        this._props.bio = bio;
    }

    public updateAvatar(avatar: string): void {
        this._props.avatar = avatar;
    }

    public updateAddress(address: string): void {
        this._props.address = address;
    }

    public static create(props: UserProfileProps, id?: UniqueEntityID): UserProfile {
        // Validate props
        if (!props.userId || props.userId.trim().length === 0) {
            throw new Error('User ID cannot be empty');
        }

        return new UserProfile(props, id);
    }
}

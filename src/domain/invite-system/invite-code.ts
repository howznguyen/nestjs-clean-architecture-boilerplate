import { Entity, UniqueEntityID } from '@/core/entities';

export type InviteCodeStatus = 'ACTIVE' | 'USED' | 'EXPIRED' | 'REVOKED';

export interface InviteCodeProps {
    code: string;
    status: InviteCodeStatus;
    maxUses: number;
    currentUses: number;
    expiresAt?: Date | null;
    createdById: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export class InviteCode extends Entity<InviteCodeProps> {
    constructor(props: InviteCodeProps, id?: UniqueEntityID) {
        super(id);
        this._props = {
            ...props,
            createdAt: props.createdAt ?? new Date(),
            updatedAt: props.updatedAt ?? new Date(),
        };
    }

    private _props: InviteCodeProps;

    get code(): string {
        return this._props.code;
    }

    get status(): InviteCodeStatus {
        return this._props.status;
    }

    get maxUses(): number {
        return this._props.maxUses;
    }

    get currentUses(): number {
        return this._props.currentUses;
    }

    get expiresAt(): Date | null | undefined {
        return this._props.expiresAt;
    }

    get createdById(): string {
        return this._props.createdById;
    }

    get createdAt(): Date {
        return this._props.createdAt!;
    }

    get updatedAt(): Date {
        return this._props.updatedAt!;
    }

    // Business logic methods

    public isValid(): boolean {
        // Check if status is ACTIVE
        if (this._props.status !== 'ACTIVE') {
            return false;
        }

        // Check if expired
        if (this._props.expiresAt && this._props.expiresAt < new Date()) {
            return false;
        }

        // Check if max uses reached
        if (this._props.currentUses >= this._props.maxUses) {
            return false;
        }

        return true;
    }

    public markAsUsed(): void {
        this._props.currentUses += 1;

        // If max uses reached, mark as USED
        if (this._props.currentUses >= this._props.maxUses) {
            this._props.status = 'USED';
        }

        this._props.updatedAt = new Date();
    }

    public revoke(): void {
        this._props.status = 'REVOKED';
        this._props.updatedAt = new Date();
    }

    public canBeUsed(): boolean {
        return this.isValid() && this._props.currentUses < this._props.maxUses;
    }

    public static create(props: InviteCodeProps, id?: UniqueEntityID): InviteCode {
        // Validate props
        if (!props.code || props.code.trim().length === 0) {
            throw new Error('Invite code cannot be empty');
        }

        if (props.maxUses < 1) {
            throw new Error('Max uses must be at least 1');
        }

        if (props.currentUses < 0) {
            throw new Error('Current uses cannot be negative');
        }

        return new InviteCode(props, id);
    }
}

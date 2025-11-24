import { Entity, UniqueEntityID } from '@/core/entities';

export interface EmailVerificationProps {
    email: string;
    code: string;
    userId?: string | null;
    expiresAt: Date;
    verified: boolean;
    createdAt?: Date;
}

export class EmailVerification extends Entity<EmailVerificationProps> {
    constructor(props: EmailVerificationProps, id?: UniqueEntityID) {
        super(id);
        this._props = {
            ...props,
            createdAt: props.createdAt ?? new Date(),
        };
    }

    private _props: EmailVerificationProps;

    get email(): string {
        return this._props.email;
    }

    get code(): string {
        return this._props.code;
    }

    get userId(): string | null | undefined {
        return this._props.userId;
    }

    get expiresAt(): Date {
        return this._props.expiresAt;
    }

    get verified(): boolean {
        return this._props.verified;
    }

    get createdAt(): Date {
        return this._props.createdAt!;
    }

    // Business logic methods

    public isExpired(): boolean {
        return this._props.expiresAt < new Date();
    }

    public isValid(): boolean {
        return !this.isExpired() && !this._props.verified;
    }

    public verify(): void {
        if (this.isExpired()) {
            throw new Error('Verification code has expired');
        }

        if (this._props.verified) {
            throw new Error('Code has already been verified');
        }

        this._props.verified = true;
    }

    public matches(inputCode: string): boolean {
        return this._props.code === inputCode;
    }

    public static create(props: EmailVerificationProps, id?: UniqueEntityID): EmailVerification {
        // Validate props
        if (!props.email || props.email.trim().length === 0) {
            throw new Error('Email cannot be empty');
        }

        if (!props.code || props.code.trim().length === 0) {
            throw new Error('Verification code cannot be empty');
        }

        if (props.expiresAt <= new Date()) {
            throw new Error('Expiration date must be in the future');
        }

        return new EmailVerification(props, id);
    }

    public static generateCode(): string {
        // Generate 6-digit OTP
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    public static createExpirationDate(minutes: number = 10): Date {
        return new Date(Date.now() + minutes * 60 * 1000);
    }
}

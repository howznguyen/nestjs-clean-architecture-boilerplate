import { Entity, UniqueEntityID } from '@/core/entities';

export interface BusinessInterestProps {
    name: string;
    slug: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export class BusinessInterest extends Entity<BusinessInterestProps> {
    constructor(props: BusinessInterestProps, id?: UniqueEntityID) {
        super(id);
        this._props = {
            ...props,
            createdAt: props.createdAt ?? new Date(),
            updatedAt: props.updatedAt ?? new Date(),
        };
    }

    private _props: BusinessInterestProps;

    get name(): string {
        return this._props.name;
    }

    get slug(): string {
        return this._props.slug;
    }

    get createdAt(): Date {
        return this._props.createdAt!;
    }

    get updatedAt(): Date {
        return this._props.updatedAt!;
    }

    public static create(props: BusinessInterestProps, id?: UniqueEntityID): BusinessInterest {
        // Validate props
        if (!props.name || props.name.trim().length === 0) {
            throw new Error('Business interest name cannot be empty');
        }

        if (!props.slug || props.slug.trim().length === 0) {
            throw new Error('Business interest slug cannot be empty');
        }

        return new BusinessInterest(props, id);
    }

    public static generateSlug(name: string): string {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
    }
}

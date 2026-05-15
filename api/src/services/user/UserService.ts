import { User, type UserDoc } from "../../models/UserSchema.js";

const INTERNAL_FIELDS = "-__v";

const ALLOWED_CREATE_FIELDS = ["name", "email", "active", "banned", "locale"] as const;
const ALLOWED_UPDATE_FIELDS = ["name", "email", "active", "banned", "locale"] as const;

type Dict = Record<string, unknown>;

const pick = (obj: Dict, allowed: readonly string[]): Dict =>
    Object.fromEntries(Object.entries(obj ?? {}).filter(([k]) => allowed.includes(k)));

const flattenName = (data: Dict): Dict => {
    const name = data.name;
    if (name && typeof name === "object") {
        for (const [key, value] of Object.entries(name as Dict)) {
            if (key === "first" || key === "last") {
                data[`name.${key}`] = value;
            }
        }
        delete data.name;
    }
    return data;
};

export const UserService = {
    get: (id: string) => User.findById(id).select(INTERNAL_FIELDS),

    create: (data: Dict): Promise<UserDoc> =>
        User.create(pick(data, ALLOWED_CREATE_FIELDS)) as unknown as Promise<UserDoc>,

    update: (id: string, data: Dict) => {
        const safe = flattenName(pick(data, ALLOWED_UPDATE_FIELDS));
        return User.findByIdAndUpdate(
            id,
            { $set: safe },
            { new: true, runValidators: true }
        ).select(INTERNAL_FIELDS);
    },

    delete: (id: string) => User.findByIdAndDelete(id),
};

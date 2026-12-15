import { model, Schema } from 'mongoose';
import { cleanOutput } from '../../utils/mongoose-transform';
import { User, USER_ROLES } from './user.entity';

const userSchema = new Schema<User>({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: {
        type: String,
        required: [true, 'email obbligatoria'],
        unique: true, // indice univoco nel database
        lowercase: true,
        trim: true
    },
    // select:false -> non viene letta dalle query se non la chiedi con .select('+password')
    password: { type: String, required: [true, 'password obbligatoria'], minlength: 1, select: false },
    role: { type: String, enum: USER_ROLES, required: true }
});

userSchema.virtual('fullName').get(function () {
    return `${this.firstName} ${this.lastName}`;
});

cleanOutput(userSchema, ['password']);

export const UserModel = model<User>('User', userSchema);

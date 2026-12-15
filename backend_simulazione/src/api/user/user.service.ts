import * as bcrypt from 'bcrypt';
import { QueryFilter } from 'mongoose';
import { UserExistsError } from '../../errors/http-error';
import { QueryUserDto } from './user.dto';
import { User } from './user.entity';
import { UserModel } from './user.model';

export class UserService {
    async add(data: Pick<User, 'firstName' | 'lastName' | 'email' | 'password' | 'role'>): Promise<User> {
        // controllo esplicito per un errore chiaro; l'indice unique protegge comunque dalle richieste in parallelo
        const existing = await UserModel.exists({ email: data.email.toLowerCase() });
        if (existing) {
            throw new UserExistsError();
        }

        const password = await bcrypt.hash(data.password, 10);
        try {
            return await UserModel.create({ ...data, password });
        } catch (err: any) {
            if (err?.code === 11000) {
                throw new UserExistsError();
            }
            throw err;
        }
    }

    async find(filters: QueryUserDto): Promise<User[]> {
        const query: QueryFilter<User> = {};
        if (filters.role) {
            query.role = filters.role;
        }
        return UserModel.find(query);
    }
}

export default new UserService();

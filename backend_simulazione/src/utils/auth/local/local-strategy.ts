import * as bcrypt from 'bcrypt';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { UserModel } from '../../../api/user/user.model';

passport.use('local', new LocalStrategy(
    { usernameField: 'email', passwordField: 'password' },
    async (email, password, done) => {
        try {
            // la password è select:false: qui la chiediamo esplicitamente
            const user = await UserModel.findOne({ email: email.toLowerCase() }).select('+password');
            const match = user && await bcrypt.compare(password, user.password);

            if (!user || !match) {
                // stesso messaggio nei due casi: non riveliamo quali email esistono
                done(null, false, { message: 'Credenziali non valide' });
                return;
            }
            done(null, user.toObject()); // toObject toglie la password (cleanOutput)
        }
        catch (err) {
            done(err);
        }
    })
);

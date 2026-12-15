import passport from 'passport';
import { ExtractJwt, Strategy as JwtStrategy } from 'passport-jwt';
import { UserModel } from '../../../api/user/user.model';
import { env } from '../../../config/env';

// Verifica il token "Authorization: Bearer ..." e carica l'utente in req.user
passport.use(new JwtStrategy(
    {
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: env.jwtSecret
    },
    async (payload, done) => {
        try {
            const user = await UserModel.findById(payload.id);
            done(null, user ? user.toObject() : false);
        }
        catch (err) {
            done(err);
        }
    })
);

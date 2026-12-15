import passport from 'passport';

// usa la strategy 'jwt': se il token è valido riempie req.user, altrimenti risponde 401
export const isAuthenticated = passport.authenticate('jwt', { session: false });

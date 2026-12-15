// UNICO punto di configurazione: per un nuovo progetto cambia il nome del database
export const env = {
    port: Number(process.env.PORT ?? 3000),
    mongoUrl: process.env.MONGO_URL ?? 'mongodb://localhost:27017/simulazione_02_esame_finale',
    jwtSecret: process.env.JWT_SECRET ?? 'my_jwt_secret',
    jwtExpiresIn: '7 days' as const
};

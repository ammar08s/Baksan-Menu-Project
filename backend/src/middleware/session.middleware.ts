import "dotenv/config";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

const sessionSecret = process.env.SESSION_SECRET;
const databaseUrl = process.env.DATABASE_URL;

if (!sessionSecret)
    throw new Error("SESSION_SECRET is required.")

if (!databaseUrl)
    throw new Error("DATABASE_URL is required.")

const PostegresSessionStore = connectPgSimple(session)

export const sessionMiddleware = session({
    store: new PostegresSessionStore({
        conString: databaseUrl,
        createTableIfMissing: true,
    }),
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 8 * 60 * 60 * 1000
    },
})
import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import dbConnect from "../../../lib/mongodb";
import User from "../../../models/User";

export default NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          scope: "openid email profile https://www.googleapis.com/auth/business.manage"
        }
      }
    })
  ],

  callbacks: {
    // ✅ Save Google tokens into MongoDB
    async signIn({ user, account }) {
      try {
        await dbConnect(); // Connect to MongoDB

        // Update existing user or create new user
        await User.findOneAndUpdate(
          { email: user.email }, // Find by email
          {
            $set: {
              name: user.name,
              googleId: account.providerAccountId,
              accessToken: account.access_token,
              refreshToken: account.refresh_token,
              tokenExpiry: account.expires_at ? new Date(account.expires_at * 1000) : null
            }
          },
          { upsert: true, new: true } // Create if not exists
        );

        return true; // Allow sign in
      } catch (error) {
        console.error("❌ Error storing user in MongoDB:", error);
        return false; // Block login if DB fails
      }
    },

    // Pass tokens to JWT (optional)
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
      }
      return token;
    },

    // Add accessToken to session object (optional)
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      return session;
    },

    // Redirect to home page after login
    async redirect() {
      return "/";
    }
  },

  secret: process.env.NEXTAUTH_SECRET
});
 
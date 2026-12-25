import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    isAdultVerified?: boolean;
    adminRole?: string | null;
    sessionToken?: string;
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      isAdultVerified: boolean;
      adminRole: string | null;
      sessionToken?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    isAdultVerified?: boolean;
    adminRole?: string | null;
    sessionToken?: string;
  }
}

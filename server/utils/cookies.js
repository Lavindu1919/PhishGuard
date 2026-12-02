const isProduction = process.env.NODE_ENV === "production";

// "none" is needed only when the client and API are on different sites
const sameSite = process.env.COOKIE_SAMESITE === "none" ? "none" : "lax";

export const cookieOptions = {
    httpOnly: true,
    secure: isProduction || sameSite === "none",
    sameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/"
};

// clearCookie must use the same options (without maxAge)
export const clearCookieOptions = {
    httpOnly: true,
    secure: cookieOptions.secure,
    sameSite,
    path: "/"
};
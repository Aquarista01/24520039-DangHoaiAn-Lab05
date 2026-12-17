export const verifyFirebaseToken = (auth) => async (req, res, next) => {
  const token = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') || '')?.[1];
  if (token) {
    try {
      const user = await auth.verifyIdToken(token);
      if (user.uid && user.firebase?.sign_in_provider === 'google.com')
        req.user = user;
    } catch {
      /* Deny invalid, expired and unverifiable tokens without logging credentials. */
    }
  }
  if (!req.user)
    return res.status(401).json({ error: 'Google sign-in required.' });
  next();
};

import {
  getSession,
  getUsers,
  saveSession,
  saveUsers,
  toPublicUser,
} from './storage';

function makeLocalToken(user) {
  return `local-demo-token-${user.id}-${Date.now()}`;
}

export const authService = {
  async register({ fullName, email, mobileNumber, password, confirmPassword }) {
    const cleanEmail = email.trim().toLowerCase();
    if (!fullName?.trim() || !cleanEmail || !mobileNumber?.trim() || !password) {
      throw new Error('Please fill in all required fields.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    if (password !== confirmPassword) {
      throw new Error('Passwords do not match.');
    }

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }

    const newUser = {
      id: Date.now(),
      fullName: fullName.trim(),
      email: cleanEmail,
      mobileNumber: mobileNumber.trim(),
      password,
      role: 'CITIZEN',
    };
    saveUsers([...users, newUser]);

    const token = makeLocalToken(newUser);
    const publicUser = toPublicUser(newUser);
    saveSession({ token, user: publicUser });
    return { token, user: publicUser };
  },

  async login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    const user = getUsers().find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user || user.password !== password) {
      throw new Error('Invalid email or password.');
    }

    const token = makeLocalToken(user);
    const publicUser = toPublicUser(user);
    saveSession({ token, user: publicUser });
    return { token, user: publicUser };
  },

  async adminLogin({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    const user = getUsers().find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user || user.password !== password) {
      throw new Error('Invalid administrator email or password.');
    }
    if (user.role !== 'ADMIN') {
      throw new Error('This account does not have administrator access.');
    }

    const token = makeLocalToken(user);
    const publicUser = toPublicUser(user);
    saveSession({ token, user: publicUser });
    return { token, user: publicUser };
  },

  async forgotPassword(email) {
    const cleanEmail = email.trim().toLowerCase();
    const users = getUsers();
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      throw new Error('No demo account found with that email address.');
    }

    const resetToken = `DEMO-${Math.floor(100000 + Math.random() * 900000)}`;
    const updated = users.map((u) =>
      u.id === user.id
        ? { ...u, resetToken, resetTokenExpiry: Date.now() + 30 * 60 * 1000 }
        : u
    );
    saveUsers(updated);

    return {
      message: 'Demo reset code generated locally in browser storage (no email server required).',
      resetToken,
    };
  },

  async resetPassword({ email, token, newPassword }) {
    const cleanEmail = email.trim().toLowerCase();
    const users = getUsers();
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (
      !user ||
      !user.resetToken ||
      user.resetToken.toUpperCase() !== token.trim().toUpperCase() ||
      !user.resetTokenExpiry ||
      Date.now() > user.resetTokenExpiry
    ) {
      throw new Error('Invalid or expired reset token.');
    }

    const updated = users.map((u) =>
      u.id === user.id
        ? { ...u, password: newPassword, resetToken: null, resetTokenExpiry: null }
        : u
    );
    saveUsers(updated);

    return { message: 'Password updated successfully. You can now sign in with your new password.' };
  },

  async getCurrentUser() {
    const session = getSession();
    if (!session?.user) {
      throw new Error('No active session.');
    }
    return session.user;
  },

  logout() {
    saveSession(null);
  },
};
